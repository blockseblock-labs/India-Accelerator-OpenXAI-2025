import { NextResponse } from "next/server";

type Quote = {
  text: string;
  author?: string;
};

const quotesByTopic: Record<string, Quote[]> = {
  sunny: [
    { text: "Keep your face to the sun and you will never see the shadows.", author: "Helen Keller" },
    { text: "A sunny day is a reminder that no storm lasts forever." },
    { text: "Bring your own sunshine wherever you go." },
    { text: "Sunshine is the best medicine." },
    { text: "Those who bring sunshine to the lives of others cannot keep it from themselves.", author: "James M. Barrie" },
  ],
  rainy: [
    { text: "Let the rain wash away the pain of yesterday." },
    { text: "Some people feel the rain. Others just get wet.", author: "Bob Marley" },
    { text: "Life isn’t about waiting for the storm to pass, it’s about learning to dance in the rain." },
    { text: "Rain showers my spirit and waters my soul." },
    { text: "The best thing one can do when it's raining is to let it rain.", author: "Henry Wadsworth Longfellow" },
  ],
  forest: [
    { text: "The clearest way into the universe is through a forest wilderness.", author: "John Muir" },
    { text: "Forests are the lungs of our land." },
    { text: "And into the forest I go, to lose my mind and find my soul." },
    { text: "In the woods, we return to reason and faith.", author: "Ralph Waldo Emerson" },
    { text: "The trees will tell their secrets to those who tune in." },
  ],
  flowers: [
    { text: "Happiness radiates like the fragrance from a flower." },
    { text: "Every flower blooms in its own time." },
    { text: "Where flowers bloom, so does hope.", author: "Lady Bird Johnson" },
    { text: "Earth laughs in flowers.", author: "Ralph Waldo Emerson" },
    { text: "Flowers always make people better, happier, and more helpful." },
  ],
  ocean: [
    { text: "The ocean stirs the heart, inspires the imagination, and brings eternal joy." },
    { text: "Live in the sunshine, swim in the sea, drink the wild air.", author: "Ralph Waldo Emerson" },
    { text: "The voice of the sea speaks to the soul." },
    { text: "The sea, once it casts its spell, holds one in its net of wonder forever.", author: "Jacques Cousteau" },
    { text: "Dance with the waves, move with the sea." },
  ],
  mountains: [
    { text: "The best view comes after the hardest climb." },
    { text: "Climb mountains not so the world can see you, but so you can see the world." },
    { text: "The mountains are calling and I must go.", author: "John Muir" },
    { text: "Every mountain top is within reach if you just keep climbing." },
    { text: "When everything feels like an uphill struggle, just think of the view from the top." },
  ],
  stars: [
    { text: "Shoot for the moon. Even if you miss, you’ll land among the stars." },
    { text: "Stars can’t shine without darkness." },
    { text: "We are all in the gutter, but some of us are looking at the stars.", author: "Oscar Wilde" },
    { text: "The cosmos is within us. We are made of star-stuff.", author: "Carl Sagan" },
    { text: "Even the darkest night will end and the sun will rise." },
  ],
  friendship: [
    { text: "Friendship is born at that moment when one person says to another: 'What! You too?'" },
    { text: "A friend is one who overlooks your broken fence and admires the flowers in your garden." },
    { text: "Friends are the siblings God never gave us." },
    { text: "A real friend is one who walks in when the rest of the world walks out." },
    { text: "Good friends are like stars. You don't always see them, but you know they're always there." },
  ],

  // ❤️ Love Quotes
  love: [
    { text: "Love is composed of a single soul inhabiting two bodies.", author: "Aristotle" },
    { text: "To love and be loved is to feel the sun from both sides." },
    { text: "Where there is love there is life.", author: "Mahatma Gandhi" },
    { text: "The best thing to hold onto in life is each other.", author: "Audrey Hepburn" },
    { text: "Love recognizes no barriers." },
  ],

  // 😀 Happiness Quotes
  happiness: [
    { text: "Happiness is not something ready-made. It comes from your own actions.", author: "Dalai Lama" },
    { text: "Count your age by friends, not years. Count your life by smiles, not tears." },
    { text: "The purpose of our lives is to be happy." },
    { text: "Happiness depends upon ourselves.", author: "Aristotle" },
    { text: "Smile, and the world smiles with you." },
  ],

  // 😢 Sad Quotes
  sad: [
    { text: "Tears are words the heart can’t express." },
    { text: "Every human walks around with a certain kind of sadness." },
    { text: "Sadness flies away on the wings of time.", author: "Jean de La Fontaine" },
    { text: "Behind every sweet smile, there is a bitter sadness." },
    { text: "It’s sad when someone you know becomes someone you knew." },
  ],

  // 💪 Motivation Quotes
  motivation: [
    { text: "Don’t watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "The future depends on what you do today.", author: "Mahatma Gandhi" },
    { text: "Push yourself, because no one else is going to do it for you." },
    { text: "Dream big and dare to fail." },
    { text: "Your limitation—it’s only your imagination." },
  ],

  // 🧠 Wisdom Quotes
  wisdom: [
    { text: "The only true wisdom is in knowing you know nothing.", author: "Socrates" },
    { text: "Turn your wounds into wisdom.", author: "Oprah Winfrey" },
    { text: "Knowing yourself is the beginning of all wisdom.", author: "Aristotle" },
    { text: "A fool thinks himself to be wise, but a wise man knows himself to be a fool.", author: "Shakespeare" },
    { text: "The invariable mark of wisdom is to see the miraculous in the common.", author: "Ralph Waldo Emerson" },
  ],

  // ⏳ Patience Quotes
  patience: [
    { text: "Patience is bitter, but its fruit is sweet.", author: "Aristotle" },
    { text: "He that can have patience can have what he will.", author: "Benjamin Franklin" },
    { text: "The two most powerful warriors are patience and time.", author: "Leo Tolstoy" },
    { text: "Patience is not the ability to wait, but the ability to keep a good attitude while waiting." },
    { text: "Have patience. All things are difficult before they become easy.", author: "Saadi" },
  ],

  // ⚒️ Hard Work Quotes
  hardwork: [
    { text: "There is no substitute for hard work.", author: "Thomas Edison" },
    { text: "Success is no accident. It is hard work, perseverance, learning, studying, sacrifice, and most of all, love of what you are doing." },
    { text: "Great things come from hard work and perseverance." },
    { text: "Without hard work, nothing grows but weeds." },
    { text: "Dreams don’t work unless you do." },
  ],

  // 🏆 Success Quotes
  success: [
    { text: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau" },
    { text: "Don’t be afraid to give up the good to go for the great.", author: "John D. Rockefeller" },
    { text: "Success is not in what you have, but who you are." },
    { text: "The road to success and the road to failure are almost exactly the same." },
    { text: "Success is liking yourself, liking what you do, and liking how you do it.", author: "Maya Angelou" },
  ],

  // ❌ Failure Quotes
  failure: [
    { text: "Failure is simply the opportunity to begin again, this time more intelligently.", author: "Henry Ford" },
    { text: "I have not failed. I've just found 10,000 ways that won't work.", author: "Thomas Edison" },
    { text: "Failure is success in progress.", author: "Albert Einstein" },
    { text: "Don’t fear failure. Fear being in the exact same place next year as you are today." },
    { text: "Only those who dare to fail greatly can ever achieve greatly.", author: "Robert F. Kennedy" },
  ],

  // 📚 Learning Quotes
  learning: [
    { text: "Live as if you were to die tomorrow. Learn as if you were to live forever.", author: "Mahatma Gandhi" },
    { text: "The beautiful thing about learning is that nobody can take it away from you.", author: "B.B. King" },
    { text: "Tell me and I forget. Teach me and I remember. Involve me and I learn.", author: "Benjamin Franklin" },
    { text: "Learning never exhausts the mind.", author: "Leonardo da Vinci" },
    { text: "The capacity to learn is a gift; the ability to learn is a skill; the willingness to learn is a choice." },
  ],
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const topic = searchParams.get("topic") || "";

  if (topic && quotesByTopic[topic]) {
    return NextResponse.json(quotesByTopic[topic]);
  }

  return NextResponse.json([{ text: "Please select a topic to see quotes." }]);
}



