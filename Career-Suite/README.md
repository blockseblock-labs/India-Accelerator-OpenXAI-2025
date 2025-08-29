# 📒 Career Suite

A Next.js app template for building Career AI Applications! This template provides three powerful career tools: Cover Letter Generator, Skills Rout Analyser, and Resume Builder.

## Features 

- **Clean Reset**: Clear all inputs with a single click
- **Instant Editing**: Easily switch between view and edit mode before finalizing your cover letter
- **Smart Clipboard**: One-click copy to clipboard for quick pasting into applications
- **Customized Download**: download in your choice of format eg. txt, word or pdf
- **Responsive UI**: Clean and modern interface built for fast, intuitive usage

### ✉️ Cover Letter Generator
- **Job-Ready Cover Letter**: Input your bio/resume and job description get the output cover letter
- **Voice Input Ready**: Mic button available for voice-to-text resume input 
- **AI-Powered**: Smart content is yielded to match with job description

### 🧠 Skills Rout Analyser 
- **Role-Based Insights**: Get a tailored skillset analysis based on your desired job title
- **Instant Roadmap**: Auto-generated learning roadmap to help close the skills gap
- **Smart Skill Breakdown**: View a clean, clickable list of required skills with direct links to learning resources
- **One-Click Flowcharts**: Visualize your roadmap as a flowchart for better planning

### 📄 Resume Builder
- **Smart Resume Generator**: Instantly convert your inputs into a professional resume
- **AI Polishing**: Optionally improve tone and structure using AI-enhanced formatting
- **Editable Fields**: Customize your name, title, contact, experience, education, and skills

## 🚀 Getting Started

### Installation

1. Navigate to the nextjs-app directory:
```bash
cd nextjs-app
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📁 Project Structure

```
nextjs-app/
├── app/
│   ├── api/
│   │   ├── cover-letter/
│   │   │   └── route.ts           # generates AI tailored cover-letter
│   │   ├── generate-mermaid/
│   │   │   └── route.ts           # generate flowchart for skills pathway to job role
│   │   └── resume/
│   │   |    └── route.ts          # build Resume 
|   |   |__ skills-gap/
|   |        |___ route.ts         # skills roadmap to job role
|   |__ components/
|   |        |__ CoverLetter.tsx   # cover letter UI
|   |        |__ ResumeBuilder.tsx # resume UI
|   |        |__ SkillsGap.tsx     # Skills route UI
|   |__ Utils/
|   |        |__downloadUtils.ts   # download functions for txt, word, pdf
│   ├── globals.css                # Global styles
│   ├── layout.tsx                 # Root layout component
│   └── page.tsx                   # Main interface with all features
├── package.json                   # Dependencies and scripts
|__ tsconfig.json                  # TypeScript configuration
|__ inputs.txt                     # sample inputs for testing
|__ README.md

```

## 🎯 How to Use

### Caption Generator
1. Click on the "Cover Letter" tab
2. Upload Bio/Resume and Job fescription as input
3. Click "Generate Cover Letter"
4. Edit, copy or download in your choice of format 

### Skills Route
1. Select the "Skills Route" tab
2. Input your prefered Job Role
3. Click "Analyse Skills"
4. See the analysed roadmap and click flowchart button to vie flowchart

### Resume Builder
1. Go to the "Resume Builder" tab
2. Input fields e.g. name, title, experience etc
3. Click "Build Resume"
4. copy or download

## 🤖 AI Model

This template uses Ollama with the `llama3:latest` model for all AI operations. Make sure you have Ollama installed and the model downloaded:

```bash
ollama pull llama3:latest
```

## 🎨 Customization

- Modify the UI in `app/page.tsx` 
- Adjust AI prompts in the API routes
- Customize styling in `app/globals.css`
- Add more social features by creating new API endpoints

## 🛠 Dependencies

- **Next.js 14**: React framework
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **Ollama**: Local AI model integration
- **mermaid CLI**: for flowcharts
- **jsPDF**: for PDF download and formatting

## 📱 Career Suite Application Use Cases

- **Job Seekers**: Generate effective and to the point cover letters and resume
- **Freshers & students**: Personalized Skill Gap Analysis
- **AI-Powered Resume Creation**: Build your resume in minutes 
- **Modular**: All-in-One Productivity Tool