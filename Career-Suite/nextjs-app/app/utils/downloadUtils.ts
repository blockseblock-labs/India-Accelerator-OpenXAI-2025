import jsPDF from "jspdf";

// Download as plain text
export const downloadText = (filename: string, text: string) => {
  const blob = new Blob([text], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
};

// Download formatted pdf
export const downloadFormattedPDF = (filename: string, text: string) => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "a4",
  });

  const margin = 40;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const fontSize = 12;
  const lineHeight = fontSize * 1.5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(fontSize);

  let cursorY = margin;

  // Split text by paragraphs
  const paragraphs = text.split("\n");

  paragraphs.forEach((para) => {
    const lines = doc.splitTextToSize(para, pageWidth - margin * 2);

    lines.forEach((line:any) => {
      // New page if exceeding page height
      if (cursorY + lineHeight > pageHeight - margin) {
        doc.addPage();
        cursorY = margin;
      }

      doc.text(line, margin, cursorY);
      cursorY += lineHeight;
    });

    cursorY += lineHeight / 2; // extra spacing between paragraphs
  });

  doc.save(filename);
};



// Download as Word
export const downloadWord = (filename: string, text: string) => {
  const blob = new Blob([text], { type: "application/msword" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
};