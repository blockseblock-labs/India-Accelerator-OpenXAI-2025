# analyze.py
# Reads JSON from stdin: { "essay": "...", "mode": "auto" }
# Tries to use llama-cpp-python to analyze the essay. If not available, prints a demo JSON.
import sys, json, os, traceback

def demo_response(essay):
    return {
        "model": None,
        "demo": True,
        "grammar": [
            {"issue": "Passive voice", "suggestion": "Consider using active voice for clarity (e.g., 'Researchers found' instead of 'It was found')."}
        ],
        "structure": [
            {"issue": "Paragraph length", "suggestion": "Break long paragraphs into smaller ones focused on single ideas."}
        ],
        "tone": [
            {"issue": "Informal tone", "suggestion": "Use formal vocabulary in academic essays."}
        ],
        "score": 75
    }

def run_llama_prompt(essay, model_path):
    try:
        from llama_cpp import Llama
    except ImportError as e:
        # llama-cpp-python not installed
        print(f"llama-cpp-python not available: {e}", file=sys.stderr)
        print("To install: pip install llama-cpp-python", file=sys.stderr)
        print("Note: On Windows, you may need Visual Studio Build Tools", file=sys.stderr)
        return None, "llama_cpp_unavailable"
    except Exception as e:
        # Other llama-cpp errors
        print(f"llama-cpp error: {e}", file=sys.stderr)
        return None, str(e)

    prompt = f"""You are an expert writing coach and English teacher. Analyze the following essay for grammar, structure, and tone.

Please provide a detailed analysis in the following JSON format:
{{
  "grammar": [
    {{"issue": "description of the grammar issue", "suggestion": "specific suggestion to fix it"}}
  ],
  "structure": [
    {{"issue": "description of the structural issue", "suggestion": "specific suggestion to improve structure"}}
  ],
  "tone": [
    {{"issue": "description of the tone issue", "suggestion": "specific suggestion to improve tone"}}
  ],
  "score": 85,
  "overall_feedback": "Brief overall assessment of the essay"
}}

Essay to analyze:
{essay}

Please analyze this essay and respond with only the JSON object:"""

    try:
        # Initialize Llama model with optimized settings
        llama = Llama(
            model_path=model_path, 
            n_ctx=4096,  # Increased context window
            n_threads=4,  # Use multiple threads for better performance
            n_batch=512,  # Batch size for processing
            verbose=False
        )
        
        # Generate response
        out = llama(
            prompt=prompt, 
            max_tokens=800,  # Increased token limit for more detailed analysis
            temperature=0.1,  # Low temperature for consistent results
            stop=["```", "```json", "```\n"]  # Stop at code blocks
        )
        
        text = out.get('choices', [{}])[0].get('text', '').strip()
        
        # Try to extract JSON from the response
        import re
        json_match = re.search(r'\{.*\}', text, re.DOTALL)
        if json_match:
            try:
                import json
                parsed_json = json.loads(json_match.group())
                return {"model": "local-llama", "analysis": parsed_json}, None
            except json.JSONDecodeError:
                pass
        
        # If JSON parsing fails, return the raw text
        return {"model": "local-llama", "raw": text}, None
        
    except Exception as e:
        return None, str(e)

def main():
    try:
        raw = sys.stdin.read()
        data = json.loads(raw)
        essay = data.get('essay','').strip()
        if not essay:
            print(json.dumps({"error":"no essay provided"}))
            return
        
        model_path = os.environ.get('MODEL_PATH','')
        if model_path and os.path.exists(model_path):
            print(f"Using local model: {model_path}", file=sys.stderr)
            resp, err = run_llama_prompt(essay, model_path)
            if resp:
                print(json.dumps(resp))
                return
            else:
                print(f"Model error: {err}", file=sys.stderr)
                # Fall through to demo
        else:
            if model_path:
                print(f"Model not found: {model_path}", file=sys.stderr)
            else:
                print("No MODEL_PATH set, using demo mode", file=sys.stderr)
        
        # Demo mode
        demo_resp = demo_response(essay)
        demo_resp["demo"] = True
        demo_resp["model"] = None
        print(json.dumps(demo_resp))
        
    except Exception as e:
        traceback.print_exc()
        print(json.dumps({"error":"exception","detail":str(e)}))

if __name__ == '__main__':
    main()
