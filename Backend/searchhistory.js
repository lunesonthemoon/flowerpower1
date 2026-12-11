
const API_URL = "YOUR_RENDER_BACKEND_URL";

// Retrieve search history from MongoDB
async function getSearchHistory() {

    const historySection =
        document.getElementById("searchHistorySection");

    const historyContainer =
        document.getElementById("searchHistory");

    // Hide the section initially
    historySection.hidden = true;

    try {

        const response = await fetch(
            `${API_URL}/api/search-history`
        );

        if (!response.ok) {
            throw new Error("Could not retrieve search history");
        }

        const history = await response.json();

        // Only display if the server returns actual records
        if (!Array.isArray(history) || history.length === 0) {
            return;
        }

        // Clear previous content
        historyContainer.replaceChildren();

        // Display each search
        history.forEach(item => {

            const entry = document.createElement("p");

            const searchName = document.createElement("strong");

            searchName.textContent = item.searchQuery;

            const searchDate = document.createElement("small");

            searchDate.textContent =
                " - " + new Date(item.dateSearched)
                    .toLocaleString();

            entry.append(searchName, searchDate);

            historyContainer.appendChild(entry);

        });

        // Show section only after records are retrieved
        historySection.hidden = false;

    } catch (error) {

        console.error("Search history unavailable:", error);

        // Keep section hidden if the server fails
        historySection.hidden = true;
    }
}

// Load history when the website opens
document.addEventListener("DOMContentLoaded", () => {
    getSearchHistory();
});
