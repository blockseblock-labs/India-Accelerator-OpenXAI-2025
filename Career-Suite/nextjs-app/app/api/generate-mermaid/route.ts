import { NextRequest, NextResponse } from "next/server";
import { tmpdir } from "os";
import { join } from "path";
import { writeFile, readFile, unlink } from "fs/promises";
import { spawn } from "child_process";

const roleRoadmaps: Record<string, Record<string, string[]>> = {
  "Frontend Developer": {
    "1. Basics": ["HTML", "CSS", "JavaScript"],
    "2. Frameworks": ["React", "Vue", "Angular"],
    "3. Tooling": ["Git", "NPM", "Webpack", "Babel"],
    "4. Deployment": ["Netlify", "Vercel", "Docker"],
  },
  "Data Engineer": {
    "1. Programming": ["Python", "SQL", "Java"],
    "2. Data Handling": ["Pandas", "Spark", "Airflow"],
    "3. Databases": ["PostgreSQL", "MongoDB", "Redshift"],
    "4. DataOps": ["Docker", "Kubernetes", "CI/CD"],
  },
};

function detectRole(roadmapText: string): string | null {
  const roles = Object.keys(roleRoadmaps);
  const lowerText = roadmapText.toLowerCase();
  for (const role of roles) {
    if (lowerText.includes(role.toLowerCase())) {
      return role;
    }
  }
  return null;
}

function generateMermaidCodeFromRoadmap(roadmapText: string): string {
  const role = detectRole(roadmapText) || "Frontend Developer"; // fallback
  const phases = roleRoadmaps[role];

  const baseNode = "TargetRole";
  let mermaid = `graph TD\n`;
  mermaid += `${baseNode}["${role} Roadmap"]\n`;

  const skillToId = new Map<string, string>();
  let nodeCounter = 0;

  function getNodeId(skill: string): string {
    if (!skillToId.has(skill)) {
      skillToId.set(skill, `Node${nodeCounter++}`);
    }
    return skillToId.get(skill)!;
  }
  let lastPhaseEndNode: string | null = null;
  for (const [phaseTitle, skills] of Object.entries(phases)) {
    const detectedSkills = skills.filter(skill =>
      roadmapText.toLowerCase().includes(skill.toLowerCase())
    );
    if (detectedSkills.length === 0) continue;
    const subgraphId = `Phase${phaseTitle.replace(/[^a-z0-9]/gi, "")}`;
    mermaid += `\n    subgraph ${subgraphId}["${phaseTitle}"]\n`;
    let prevSkillNode: string | null = null;
    detectedSkills.forEach((skill) => {
      const nodeId = getNodeId(skill);
      mermaid += `        ${nodeId}["${skill}"]\n`;
      if (prevSkillNode) {
        mermaid += `        ${prevSkillNode} --> ${nodeId}\n`;
      }
      prevSkillNode = nodeId;
    });
    mermaid += `    end\n`;
    const firstSkillNode = getNodeId(detectedSkills[0]);
    if (lastPhaseEndNode) {
      mermaid += `    ${lastPhaseEndNode} --> ${firstSkillNode}\n`;
    } else {
      mermaid += `    ${baseNode} --> ${firstSkillNode}\n`;
    }
    lastPhaseEndNode = getNodeId(detectedSkills[detectedSkills.length - 1]);
  }
  return mermaid;
}

async function generateFlowchartImage(mermaidCode: string): Promise<string> {
  const tmpFolder = tmpdir();
  const inputPath = join(tmpFolder, `diagram-${Date.now()}.mmd`);
  const outputPath = join(tmpFolder, `diagram-${Date.now()}.png`);
  // Write Mermaid code to input file
  await writeFile(inputPath, mermaidCode);
  const mmdcPath = "C:\Users\chet2\AppData\Roaming\npm\mmdc.cmd";
  // Spawn mmdc CLI to generate PNG
  await new Promise<void>((resolve, reject) => {
    const proc = spawn("npx", ["mmdc", "-i", inputPath, "-o", outputPath], { shell: true });
    proc.on("error", reject);
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`mmdc exited with code ${code}`));
    });
  });
  // Read PNG file as base64
  const imageBuffer = await readFile(outputPath);
  // Clean up temp files
  await unlink(inputPath);
  await unlink(outputPath);
  return `data:image/png;base64,${imageBuffer.toString("base64")}`;
}

export async function POST(req: NextRequest) {
  try {
    const { roadmap } = await req.json();
    if (!roadmap || typeof roadmap !== "string") {
      return NextResponse.json({ error: "Missing or invalid roadmap" }, { status: 400 });
    }
    const mermaidCode = generateMermaidCodeFromRoadmap(roadmap);
    const base64Image = await generateFlowchartImage(mermaidCode);
    return NextResponse.json({ image: base64Image });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}
