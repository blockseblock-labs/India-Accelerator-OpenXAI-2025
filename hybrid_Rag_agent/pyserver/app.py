from flask import Flask, request, jsonify
from flask_cors import CORS
from langchain_ollama import OllamaEmbeddings, OllamaLLM
from langchain_chroma import Chroma
from langchain_community.document_loaders import PyPDFLoader
from langchain.agents import initialize_agent, Tool
import os

app = Flask(__name__)
CORS(app)  # allow frontend (3000) to call Flask (5000)

# ---------------------
# Config
# ---------------------
DB_DIR = "./chroma_pdf_db"
COLLECTION_NAME = "pdf_collection"

# Initialize embeddings + LLM (Ollama must be running locally)
embeddings = OllamaEmbeddings(model="mxbai-embed-large")
# llm = OllamaLLM(model="gemma3")
llm = OllamaLLM(model="llama3")

# Initialize / load Chroma
vector_store = Chroma(
    collection_name=COLLECTION_NAME,
    persist_directory=DB_DIR,
    embedding_function=embeddings
)

retriever = vector_store.as_retriever(search_kwargs={"k": 5})

# ---------------------
# Tools
# ---------------------
def search_pdfs(query: str):
    """Fetch relevant chunks from stored PDFs in Chroma."""
    docs = retriever.get_relevant_documents(query)
    return "\n\n".join([doc.page_content for doc in docs])

tools = [
    Tool.from_function(
        name="PDF Retriever",
        func=search_pdfs,
        description="Use this to answer questions from the uploaded PDFs"
    ),
    # 🔮 later you can just add more tools here (web search, calculator, etc.)
]

# Create agent
agent = initialize_agent(
    tools=tools,
    llm=llm,
    agent="zero-shot-react-description",
    verbose=True
)

# ---------------------
# Routes
# ---------------------

@app.route("/upload-pdf", methods=["POST"])
def upload_pdf():
    """Upload a PDF and store embeddings in ChromaDB."""
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
    
    file = request.files["file"]
    pdf_path = os.path.join("uploads", file.filename)
    os.makedirs("uploads", exist_ok=True)
    file.save(pdf_path)

    # Load PDF into documents
    loader = PyPDFLoader(pdf_path)
    documents = loader.load()

    # Add to Chroma
    vector_store.add_documents(documents)

    return jsonify({"message": "PDF processed and added to ChromaDB!"})


@app.route("/ask", methods=["POST"])
def ask_question():
    """Ask a question. Ollama decides if it needs to use tools (PDF retriever)."""
    data = request.json
    question = data.get("question", "")

    if not question:
        return jsonify({"error": "No question provided"}), 400

    try:
        answer = agent.run(question)
        return jsonify({"answer": answer})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(port=5000, debug=True)
