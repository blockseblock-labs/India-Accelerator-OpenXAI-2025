from langchain_ollama import OllamaEmbeddings
from langchain_chroma import Chroma
from langchain_core.documents import Document
from langchain_community.document_loaders import PyPDFLoader
import os

# Path to uploaded PDF (from frontend)
pdf_path = "uploads/user_file.pdf"

# Load PDF -> split into documents
loader = PyPDFLoader(pdf_path)
documents = loader.load()   # returns a list of Documents (page by page)

# Initialize embeddings
embeddings = OllamaEmbeddings(model="mxbai-embed-large")

# ChromaDB persist location
db_location = "./chroma_pdf_db"
add_documents = not os.path.exists(db_location)

# Create / load Chroma vector store
vector_store = Chroma(
    collection_name="pdf_collection",
    persist_directory=db_location,
    embedding_function=embeddings
)

# Add documents if new
if add_documents:
    vector_store.add_documents(documents=documents)

# Create retriever
retriever = vector_store.as_retriever(search_kwargs={"k": 5})
