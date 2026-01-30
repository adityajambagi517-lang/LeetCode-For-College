
import os
import pymongo
from datasets import load_dataset
from dotenv import load_dotenv
import re

# Load environment variables
load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

MONGODB_URI = os.getenv('MONGODB_URI')
if not MONGODB_URI:
    print("Error: MONGODB_URI not found in .env file")
    exit(1)

def clean_text(text):
    if not text:
        return ""
    return text.strip()

def map_difficulty(rating):
    # Map Codeforces rating to Easy/Medium/Hard
    try:
        rating = int(rating)
        if rating < 1200:
            return "Easy"
        elif rating < 1600:
            return "Medium"
        else:
            return "Hard"
    except:
        return "Medium"

def ingest_problems():
    print("Connecting to MongoDB...")
    client = pymongo.MongoClient(MONGODB_URI)
    db = client.get_database()
    problems_collection = db['problems']

    print("Loading dataset from Hugging Face (cais/competition_math is good but let's try deepmind/code_contests or similar public ones)...")
    # Using a known accessible dataset for competitive programming
    # 'apps' is popular but complex structure. 'deepmind/code_contests' is huge.
    # Let's try 'codeparrot/apps' or 'HuggingFaceH4/code_contest_competitive_programming' if available.
    # Actually 'TACO' (BAAI/TACO) is good as found in research.
    
    dataset_name = "BAAI/TACO"
    print(f"Downloading {dataset_name} dataset... (this may take a while)")
    
    try:
        dataset = load_dataset(dataset_name, split="train", streaming=True)
    except Exception as e:
        print(f"Error loading dataset: {e}")
        return

    print("Dataset loaded. Processing problems...")
    
    count = 0
    max_problems = 50 # Limit for now to avoid overwhelming DB
    
    for item in dataset:
        if count >= max_problems:
            break
            
        try:
            # TACO fields: question, solutions, starter_code, input_output, difficulty, skill_types, url, source
            
            # Skip if no test cases
            if not item.get('input_output'):
                continue
                
            input_output = item['input_output']
            try:
                # It's usually a string representation of JSON or already a dict
                if isinstance(input_output, str):
                    import json
                    io_data = json.loads(input_output)
                else:
                    io_data = input_output
                    
                inputs = io_data.get('inputs', [])
                outputs = io_data.get('outputs', [])
            except:
                continue
                
            if not inputs or not outputs or len(inputs) != len(outputs):
                continue
                
            title = clean_text(item.get('name', '')) or f"Problem {count + 1}"
            description = clean_text(item.get('question', ''))
            
            # Skip if already exists
            if problems_collection.find_one({"title": title}):
                print(f"Skipping existing: {title}")
                continue

            # Format test cases
            test_cases = []
            # Take up to 5 test cases
            for i in range(min(5, len(inputs))):
                test_cases.append({
                    "input": str(inputs[i]),
                    "output": str(outputs[i]),
                    "isHidden": i > 1 # Hide after first 2
                })
                
            # Determine difficulty
            diff_val = item.get('difficulty', 'EASY')
            if isinstance(diff_val, int):
                 difficulty = "Easy" if diff_val < 3 else "Medium" if diff_val < 6 else "Hard"
            else:
                diff_str = str(diff_val).upper()
                difficulty = "Easy" if "EASY" in diff_str else "Hard" if "HARD" in diff_str else "Medium"

            problem_doc = {
                "title": title,
                "description": description,
                "inputFormat": "See description",
                "outputFormat": "See description",
                "constraints": "See description",
                "examples": f"Input:\n{inputs[0]}\n\nOutput:\n{outputs[0]}",
                "difficulty": difficulty,
                "language": "Any", # Support multiple languages
                "topic": item.get('skill_types', ['General'])[0] if item.get('skill_types') else "Algorithms",
                "category": "DSA",
                "tags": item.get('tags', []),
                "solution": item.get('solutions', [''])[0] if item.get('solutions') else "",
                "testCases": test_cases,
                "solveCount": 0,
                "reward": 10 if difficulty == "Easy" else 25 if difficulty == "Medium" else 50
            }
            
            problems_collection.insert_one(problem_doc)
            print(f"Inserted: {title} ({difficulty})")
            count += 1
            
        except Exception as e:
            print(f"Error processing item: {e}")
            continue

    print(f"Successfully processed and inserted {count} problems.")
    client.close()

if __name__ == "__main__":
    ingest_problems()
