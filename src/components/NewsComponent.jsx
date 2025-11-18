import React, { useState, useEffect } from "react";
import notices from "../assets/Notices.json";

const NewsComponent = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setNews(notices);
    setLoading(false);
  }, []);

  const isDownloadable = (url) => {
    return url.endsWith(".xlsx") || url.endsWith(".docx");
  };

  return (
    <div className="absolute top-[10%] right-5 w-[30%] z-10">
      <div
        className="flex flex-col items-center bg-white/30 shadow-xl rounded-2xl backdrop-blur-sm border border-gray-200"
        style={{ boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)" }}
      >
        {/* Title */}
        <p className="font-semibold text-lg py-3 text-gray-800 border-b border-gray-300 w-full text-center bg-gradient-to-r from-white to-gray-50 rounded-t-2xl">
          📰 What's New
        </p>

        {/* News List */}
        <div className="px-4 py-2 h-[20rem] overflow-auto w-full bg-white/40 rounded-b-2xl scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
          {loading ? (
            <p className="text-center text-gray-500 text-sm py-2">
              Loading news...
            </p>
          ) : news.length > 0 ? (
            <ul className="list-inside space-y-2">
              {news.map((item) => (
                <li key={item.id} className="leading-snug text-blue-700 hover:text-blue-900 ">
                  <a
                    href={item.value}
                    target={isDownloadable(item.value) ? "_self" : "_blank"}
                    rel="noopener noreferrer"
                    download={isDownloadable(item.value) ? true : undefined}
                    className="font-medium hover:underline transition-all duration-200 flex items-center gap-2"
                  >
                    {/* File type icon */}
                    {item.value.endsWith(".pdf") && (
                      <span className="text-red-600 text-sm">📄</span>
                    )}
                    {item.value.endsWith(".xlsx") && (
                      <span className="text-green-600 text-sm">📊</span>
                    )}
                    {item.value.endsWith(".docx") && (
                      <span className="text-blue-600 text-sm">📝</span>
                    )}
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-center text-sm">
              No news available.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export { NewsComponent };
