 class Library {
        constructor() {
          this.books = JSON.parse(localStorage.getItem("books")) || [];
          this.history = JSON.parse(localStorage.getItem("history")) || [];

          if (this.books.length === 0) {
            this.loadSampleBooks();
          }
        }

        loadSampleBooks() {
          this.books = [
            {
              id: 1,
              title: "The Great Gatsby",
              author: "F. Scott Fitzgerald",
              category: "Classic",
              borrowed: false,
            },
            {
              id: 2,
              title: "To Kill a Mockingbird",
              author: "Harper Lee",
              category: "Classic",
              borrowed: true,
            },
            {
              id: 3,
              title: "Atomic Habits",
              author: "James Clear",
              category: "Self-Help",
              borrowed: false,
            },
            {
              id: 4,
              title: "Clean Code",
              author: "Robert C. Martin",
              category: "Programming",
              borrowed: false,
            },
            {
              id: 5,
              title: "The Alchemist",
              author: "Paulo Coelho",
              category: "Fiction",
              borrowed: true,
            },
          ];
          this.save();
        }

        save() {
          localStorage.setItem("books", JSON.stringify(this.books));
          localStorage.setItem("history", JSON.stringify(this.history));
        }

        add(title, author, category) {
          this.books.push({
            id: Date.now(),
            title,
            author,
            category,
            borrowed: false,
          });
          this.save();
        }

        toggleBorrow(id) {
          const book = this.books.find((b) => b.id === id);
          if (!book) return;

          book.borrowed = !book.borrowed;

          this.history.push({
            title: book.title,
            action: book.borrowed ? "Borrowed" : "Returned",
            date: new Date().toLocaleString(),
          });

          this.save();
        }

        delete(id) {
          this.books = this.books.filter((b) => b.id !== id);
          this.save();
        }
      }

      const library = new Library();

      function render() {
        const tbody = document.getElementById("bookList");
        tbody.innerHTML = "";

        const search = document.getElementById("search").value.toLowerCase();
        const filter = document.getElementById("filterCategory").value;

        const filtered = library.books.filter(
          (b) =>
            (b.title.toLowerCase().includes(search) ||
              b.author.toLowerCase().includes(search)) &&
            (!filter || b.category === filter),
        );

        filtered.forEach((book) => {
          const row = document.createElement("tr");
          row.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.category}</td>
            <td class="status ${book.borrowed ? "borrowed" : "available"}">
                ${book.borrowed ? "Borrowed" : "Available"}
            </td>
            <td>
                <button class="action" onclick="toggleBorrow(${book.id})">
                    ${book.borrowed ? "Return" : "Borrow"}
                </button>
                <button class="action" onclick="deleteBook(${book.id})">
                    Delete
                </button>
            </td>
        `;
          tbody.appendChild(row);
        });

        updateStats();
        updateCategories();
      }

      function updateStats() {
        document.getElementById("totalBooks").innerText = library.books.length;
        document.getElementById("borrowedBooks").innerText =
          library.books.filter((b) => b.borrowed).length;
        document.getElementById("availableBooks").innerText =
          library.books.filter((b) => !b.borrowed).length;
      }

      function updateCategories() {
        const select = document.getElementById("filterCategory");
        const categories = [...new Set(library.books.map((b) => b.category))];
        select.innerHTML = `<option value="">All Categories</option>`;
        categories.forEach((cat) => {
          select.innerHTML += `<option value="${cat}">${cat}</option>`;
        });
      }

      function addBook() {
        const title = document.getElementById("title").value.trim();
        const author = document.getElementById("author").value.trim();
        const category = document.getElementById("category").value.trim();

        if (!title || !author || !category) {
          alert("Please fill all fields");
          return;
        }

        library.add(title, author, category);

        document.getElementById("title").value = "";
        document.getElementById("author").value = "";
        document.getElementById("category").value = "";

        render();
      }

      function toggleBorrow(id) {
        library.toggleBorrow(id);
        render();
      }

      function deleteBook(id) {
        library.delete(id);
        render();
      }

      function showHistory() {
        const modal = document.getElementById("historyModal");
        const list = document.getElementById("historyList");

        list.innerHTML = "";

        library.history
          .slice()
          .reverse()
          .forEach((h) => {
            const li = document.createElement("li");
            li.textContent = `${h.title} - ${h.action} on ${h.date}`;
            list.appendChild(li);
          });

        modal.style.display = "flex";
      }

      function closeHistory() {
        document.getElementById("historyModal").style.display = "none";
      }

      function toggleDarkMode() {
        document.body.classList.toggle("dark");
      }

      document.getElementById("search").addEventListener("input", render);
      document
        .getElementById("filterCategory")
        .addEventListener("change", render);

      render();