import Parser from "rss-parser";

async function getTrends() {
  const parser = new Parser();
  try {
    const feed = await parser.parseURL("http://feeds.bbci.co.uk/news/health/rss.xml");
    return feed.items.slice(0, 5);
  } catch (error) {
    console.error("Error fetching RSS feed:", error);
    return [];
  }
}

export default async function Trends() {
  const trends = await getTrends();

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-4xl font-bold text-green-600 text-center mb-8">NutriAI Health Trends</h1>
      {trends.length === 0 ? (
        <p className="text-center text-gray-700">
          Unable to fetch trends at this time. Please try again later.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trends.map((item, i) => (
            <div
              key={i}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition transform hover:-translate-y-1"
            >
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 font-semibold hover:underline"
              >
                {item.title}
              </a>
              <p className="text-gray-500 text-sm mt-2">{item.pubDate}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}