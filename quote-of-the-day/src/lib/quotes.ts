export type Quote = { text: string; author: string };

export const quotes: Record<string, Quote[]> = {
  motivational: [
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Success is not final; failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  ],
  stressed: [
    { text: "Sometimes the most productive thing you can do is relax.", author: "Mark Black" },
    { text: "You don't have to control your thoughts; you just have to stop letting them control you.", author: "Dan Millman" },
  ],
  sad: [
    { text: "Even the darkest night will end and the sun will rise.", author: "Victor Hugo" },
    { text: "Rock bottom became the solid foundation on which I rebuilt my life.", author: "J.K. Rowling" },
  ],
  happy: [
    { text: "The purpose of our lives is to be happy.", author: "Dalai Lama" },
    { text: "Be yourself; everyone else is already taken.", author: "Oscar Wilde" },
  ],
  contemplative: [
    { text: "The unexamined life is not worth living.", author: "Socrates" },
    { text: "Life can only be understood backwards; but it must be lived forwards.", author: "Søren Kierkegaard" },
  ],
  creative: [
    { text: "Creativity takes courage.", author: "Henri Matisse" },
    { text: "Creativity is intelligence having fun.", author: "Albert Einstein" },
  ],
};

export const allQuotes: Quote[] = Object.values(quotes).flat();
