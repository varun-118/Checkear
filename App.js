
import { useEffect, useState } from "react";

function App() {
    const [articles, setArticles] = useState([]);
    const [selectedArticle, setSelectedArticle] = useState(null);

    /* ===============================
       FETCH ARTICLES
    ================================ */
    useEffect(() => {
        fetch("http://localhost:3001/batch-articles")
            .then((res) => res.json())
            .then((data) => setArticles(data))
            .catch((err) => console.error(err));
    }, []);

    /* ===============================
       SCRAPE + ANALYZE
    ================================ */
    const expandArticle = async (article) => {
        if (article.expanded) {
            setSelectedArticle(article);
            return;
        }

        const res = await fetch(
            `http://localhost:3001/scrape-article?url=${encodeURIComponent(
                article.url
            )}`
        );

        const data = await res.json();

        const updated = {
            ...article,
            content: data.content,
            image: data.image, // ✅ ONLY ADDITION
            bias: data.bias,
            overall_bias: data.overall_direction,
            overall_score: data.overall_score,
            confidence: data.confidence,
            report: data.report,
            expanded: true,
        };

        setArticles((prev) =>
            prev.map((a) => (a.id === article.id ? updated : a))
        );

        setSelectedArticle(updated);
    };

    /* ===============================
       HIGHLIGHT LOGIC (UNCHANGED)
    ================================ */
    const renderContent = (article) => {
        if (!article.content) return null;

        return article.content.split("\n\n").map((paragraph, index) => {
            const match = article.bias?.find((b) =>
                paragraph.toLowerCase().includes(
                    b.sentence.toLowerCase().slice(0, 40)
                )
            );

            let bg = "transparent";

            if (match?.label === "RIGHT") {
                bg = "rgba(255, 0, 0, 0.25)";
            } else if (match?.label === "LEFT") {
                bg = "rgba(0, 0, 255, 0.25)";
            }

            return (
                <p
                    key={index}
                    style={{
                        backgroundColor: bg,
                        padding: match ? "8px" : "0px",
                        borderRadius: "8px",
                        transition: "0.2s ease",
                        lineHeight: "1.6",
                    }}
                >
                    {paragraph}
                </p>
            );
        });
    };

    /* ===============================
       FULL ARTICLE VIEW
    ================================ */
    if (selectedArticle) {
        return (
            <div style={{ padding: "40px", fontFamily: "Arial" }}>
                <button
                    onClick={() => setSelectedArticle(null)}
                    style={{
                        marginBottom: "20px",
                        padding: "6px 12px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        background: "#fff",
                        cursor: "pointer",
                    }}
                >
                    ← Back to Articles
                </button>

                <h1>{selectedArticle.title}</h1>
                {/* Article Image (ADDED ONLY) */}
                {selectedArticle.image && (
                    <img
                        src={selectedArticle.image}
                        alt="Article"
                        style={{
                            width: "100%",
                            maxHeight: "500px",
                            objectFit: "cover",
                            borderRadius: "12px",
                            margin: "20px 0"
                        }}
                    />
                )}

                {/* Bias Summary */}
                <div
                    style={{
                        margin: "20px 0",
                        padding: "15px",
                        background: "#f5f5f5",
                        borderRadius: "10px",
                    }}
                >
                    <strong>Overall Bias:</strong>{" "}
                    <span
                        style={{
                            color:
                                selectedArticle.overall_bias === "RIGHT"
                                    ? "red"
                                    : selectedArticle.overall_bias === "LEFT"
                                        ? "blue"
                                        : "gray",
                        }}
                    >
    {selectedArticle.overall_bias}
</span>

                    <div style={{ marginTop: "8px", fontSize: "14px" }}>
                        Bias Score:{" "}
                        {selectedArticle.overall_score
                            ? `${Math.round(selectedArticle.overall_score * 100)}%`
                            : "0%"}
                    </div>

                    <div style={{ fontSize: "14px" }}>
                        Confidence:{" "}
                        {selectedArticle.confidence
                            ? `${Math.round(selectedArticle.confidence * 100)}%`
                            : "0%"}
                    </div>
                </div>

                {/* AI Report */}
                {selectedArticle.report && (
                    <div
                        style={{
                            marginBottom: "30px",
                            padding: "15px",
                            background: "#eef2ff",
                            borderRadius: "10px",
                            lineHeight: "1.6",
                        }}
                    >
                        <strong>AI Analysis Report:</strong>
                        <p style={{ marginTop: "10px" }}>
                            {selectedArticle.report}
                        </p>
                    </div>
                )}

                {/* Highlighted Content */}
                {renderContent(selectedArticle)}
            </div>
        );
    }

    /* ===============================
       HOME PAGE (CARDS VIEW)
    ================================ */
    return (
        <div style={{ padding: "30px", fontFamily: "Arial" }}>
            <h1>Bias News Analyzer</h1>

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                    gap: "20px",
                    marginTop: "30px",
                }}
            >
                {articles.map((article) => (
                    <div
                        key={article.id}
                        style={{
                            border: "1px solid #ddd",
                            padding: "20px",
                            borderRadius: "12px",
                            background: "#fff",
                        }}
                    >
                        <h3>{article.title}</h3>
                        <p style={{ fontSize: "14px", color: "#555" }}>
                            {article.excerpt}
                        </p>

                        <a
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                display: "inline-block",
                                marginTop: "10px",
                                marginRight: "10px",
                                color: "#1d4ed8",
                                fontWeight: "bold",
                                textDecoration: "none",
                            }}
                        >
                            Read Original →
                        </a>

                        <button
                            onClick={() => expandArticle(article)}
                            style={{
                                padding: "6px 12px",
                                borderRadius: "6px",
                                border: "none",
                                background: "#111827",
                                color: "#fff",
                                cursor: "pointer",
                            }}
                        >
                            Read Full Article
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default App;