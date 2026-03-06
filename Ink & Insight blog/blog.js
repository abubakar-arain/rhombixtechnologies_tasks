 // Data Storage
      let posts = [];
      let comments = {};
      let currentUser = null;
      let currentPostId = null;

      // Default Admin Credentials
      const ADMIN_CREDENTIALS = {
        username: "abarain",
        password: "abarain",
      };

     
      // Initialize
      document.addEventListener("DOMContentLoaded", () => {
        loadData();
        renderBlogPosts();
        initializeEventListeners();
      });

      // Load data from localStorage
      function loadData() {
        const storedPosts = localStorage.getItem("blogPosts");
        const storedComments = localStorage.getItem("blogComments");

        if (storedPosts) {
          posts = JSON.parse(storedPosts);
        } else {
          posts = [...samplePosts];
          saveData();
        }

        if (storedComments) {
          comments = JSON.parse(storedComments);
        }
      }

      // Save data to localStorage
      function saveData() {
        localStorage.setItem("blogPosts", JSON.stringify(posts));
        localStorage.setItem("blogComments", JSON.stringify(comments));
      }

      // Event Listeners
      function initializeEventListeners() {
        // Navigation
        document.querySelectorAll(".nav-link").forEach((link) => {
          link.addEventListener("click", handleNavigation);
        });

        // Category Filter
        document.querySelectorAll(".category-btn").forEach((btn) => {
          btn.addEventListener("click", handleCategoryFilter);
        });

        // Search
        document
          .getElementById("searchInput")
          .addEventListener("input", handleSearch);

        // Back button
        document.getElementById("backBtn").addEventListener("click", () => {
          document.getElementById("postView").style.display = "none";
          document.querySelector(".main-content").style.display = "block";
          document.querySelector(".footer").style.display = "block";
        });

        // Admin login
        document
          .getElementById("loginForm")
          .addEventListener("submit", handleAdminLogin);
        document.getElementById("backToHome").addEventListener("click", () => {
          document.getElementById("adminPanel").style.display = "none";
        });

        // Admin navigation
        document.querySelectorAll(".admin-nav-link").forEach((link) => {
          link.addEventListener("click", handleAdminNavigation);
        });

        // Logout
        document
          .getElementById("logoutBtn")
          .addEventListener("click", handleLogout);

        // Post form
        document
          .getElementById("postForm")
          .addEventListener("submit", handlePostSubmit);
        document.getElementById("cancelEdit").addEventListener("click", () => {
          document.getElementById("postForm").reset();
          document.getElementById("editPostId").value = "";
          document.getElementById("postFormTitle").textContent =
            "Create New Post";
        });

        // Editor toolbar
        document.querySelectorAll(".editor-btn").forEach((btn) => {
          btn.addEventListener("click", handleEditorCommand);
        });

        // Comment submission
        document
          .getElementById("submitComment")
          .addEventListener("click", handleCommentSubmit);
      }

      // Navigation Handler
      function handleNavigation(e) {
        e.preventDefault();
        const page = e.target.dataset.page;

        document.querySelectorAll(".nav-link").forEach((link) => {
          link.classList.remove("active");
        });
        e.target.classList.add("active");

        if (page === "admin") {
          document.getElementById("adminPanel").style.display = "block";
          document.querySelector(".main-content").style.display = "none";
          document.querySelector(".footer").style.display = "none";
          document.querySelector(".hero").style.display = "none";
        } else {
          document.getElementById("adminPanel").style.display = "none";
          document.querySelector(".main-content").style.display = "block";
          document.querySelector(".footer").style.display = "block";
          document.querySelector(".hero").style.display = "flex";
        }
      }

      // Category Filter
      function handleCategoryFilter(e) {
        document.querySelectorAll(".category-btn").forEach((btn) => {
          btn.classList.remove("active");
        });
        e.target.classList.add("active");

        const category = e.target.dataset.category;
        renderBlogPosts(category);
      }

      // Search Handler
      function handleSearch(e) {
        const query = e.target.value.toLowerCase();
        const filtered = posts.filter(
          (post) =>
            post.title.toLowerCase().includes(query) ||
            post.excerpt.toLowerCase().includes(query) ||
            post.category.toLowerCase().includes(query),
        );
        renderBlogPosts(null, filtered);
      }

      // Render Blog Posts
      function renderBlogPosts(category = "all", filteredPosts = null) {
        const blogGrid = document.getElementById("blogGrid");
        let postsToRender = filteredPosts || posts;

        if (category !== "all" && !filteredPosts) {
          postsToRender = posts.filter((post) => post.category === category);
        }

        blogGrid.innerHTML = postsToRender
          .map(
            (post) => `
                <div class="blog-card" onclick="viewPost(${post.id})" style="animation: fadeIn 0.5s ease">
                    <img src="${post.image}" alt="${post.title}" class="blog-image">
                    <div class="blog-info">
                        <div class="blog-meta">
                            <span class="blog-category">${post.category}</span>
                            <span class="blog-date">${formatDate(post.date)}</span>
                        </div>
                        <h3 class="blog-title">${post.title}</h3>
                        <p class="blog-excerpt">${post.excerpt}</p>
                        <div class="blog-footer">
                            <span>${post.author}</span>
                            <a href="#" class="read-more">Read more <i class="fas fa-arrow-right"></i></a>
                        </div>
                    </div>
                </div>
            `,
          )
          .join("");
      }

      // View Single Post
      function viewPost(id) {
        const post = posts.find((p) => p.id === id);
        if (!post) return;

        currentPostId = id;

        // Update views
        post.views = (post.views || 0) + 1;
        saveData();

        document.querySelector(".main-content").style.display = "none";
        document.querySelector(".hero").style.display = "none";
        document.querySelector(".footer").style.display = "none";
        document.getElementById("postView").style.display = "block";

        // Populate post content
        document.getElementById("postCategory").textContent = post.category;
        document.getElementById("postDate").textContent = formatDate(post.date);
        document.getElementById("postTitle").textContent = post.title;
        document.getElementById("postAuthor").textContent = post.author;
        document.getElementById("postReadTime").textContent = calculateReadTime(
          post.content,
        );
        document.getElementById("postAuthorImg").src =
          `https://ui-avatars.com/api/?name=${post.author}&background=c9a961&color=fff&size=50`;
        document.getElementById("postImage").src = post.image;
        document.getElementById("postBody").innerHTML = post.content;

        // Render tags
        if (post.tags && post.tags.length > 0) {
          document.getElementById("postTags").innerHTML = post.tags
            .map((tag) => `<span class="tag">#${tag}</span>`)
            .join("");
        }

        // Render comments
        renderComments(id);

        // Scroll to top
        window.scrollTo(0, 0);
      }

      // Render Comments
      function renderComments(postId) {
        const postComments = comments[postId] || [];
        const commentsList = document.getElementById("commentsList");
        const commentCount = document.getElementById("commentCount");

        commentCount.textContent = `(${postComments.length})`;

        if (postComments.length === 0) {
          commentsList.innerHTML =
            '<p style="text-align: center; color: var(--light-text);">No comments yet. Be the first to share your thoughts!</p>';
          return;
        }

        commentsList.innerHTML = postComments
          .map(
            (comment) => `
                <div class="comment">
                    <div class="comment-header">
                        <span class="comment-author">${comment.name}</span>
                        <span class="comment-date">${formatDate(comment.date)}</span>
                    </div>
                    <p class="comment-text">${comment.text}</p>
                </div>
            `,
          )
          .join("");
      }

      // Handle Comment Submission
      function handleCommentSubmit() {
        const name = document.getElementById("commentName").value.trim();
        const text = document.getElementById("commentText").value.trim();

        if (!name || !text) {
          alert("Please fill in all fields");
          return;
        }

        if (!comments[currentPostId]) {
          comments[currentPostId] = [];
        }

        comments[currentPostId].push({
          name,
          text,
          date: new Date().toISOString().split("T")[0],
        });

        saveData();
        renderComments(currentPostId);

        // Clear form
        document.getElementById("commentName").value = "";
        document.getElementById("commentText").value = "";

        // Show success message
        alert("Comment posted successfully!");
      }

      // Admin Login
      function handleAdminLogin(e) {
        e.preventDefault();

        const username = document.getElementById("adminUsername").value;
        const password = document.getElementById("adminPassword").value;

        if (
          username === ADMIN_CREDENTIALS.username &&
          password === ADMIN_CREDENTIALS.password
        ) {
          currentUser = username;
          document.getElementById("adminLogin").style.display = "none";
          document.getElementById("adminDashboard").style.display = "flex";
          loadAdminData();
        } else {
          alert("Invalid credentials. Default is admin/admin123");
        }
      }

      // Admin Logout
      function handleLogout() {
        currentUser = null;
        document.getElementById("adminLogin").style.display = "flex";
        document.getElementById("adminDashboard").style.display = "none";
        document.getElementById("loginForm").reset();
      }

      // Admin Navigation
      function handleAdminNavigation(e) {
        e.preventDefault();

        document.querySelectorAll(".admin-nav-link").forEach((link) => {
          link.classList.remove("active");
        });
        e.target.classList.add("active");

        document.querySelectorAll(".admin-section").forEach((section) => {
          section.classList.remove("active");
        });

        const section = e.target.dataset.section;
        document.getElementById(`${section}Section`).classList.add("active");

        if (section === "posts") {
          renderAdminPosts();
        } else if (section === "comments") {
          renderAdminComments();
        } else if (section === "stats") {
          updateStats();
        }
      }

      // Load Admin Data
      function loadAdminData() {
        renderAdminPosts();
        updateStats();
      }

      // Render Admin Posts Table
      function renderAdminPosts() {
        const tbody = document.getElementById("postsTableBody");

        tbody.innerHTML = posts
          .map(
            (post) => `
                <tr>
                    <td>${post.title}</td>
                    <td><span style="text-transform: capitalize;">${post.category}</span></td>
                    <td>${formatDate(post.date)}</td>
                    <td>${(comments[post.id] || []).length}</td>
                    <td>
                        <button class="action-btn btn-edit" onclick="editPost(${post.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="action-btn btn-delete" onclick="deletePost(${post.id})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                </tr>
            `,
          )
          .join("");
      }

      // Edit Post
      function editPost(id) {
        const post = posts.find((p) => p.id === id);
        if (!post) return;

        document.getElementById("editPostId").value = id;
        document.getElementById("postTitleInput").value = post.title;
        document.getElementById("postCategoryInput").value = post.category;
        document.getElementById("postAuthorInput").value = post.author;
        document.getElementById("postImageInput").value = post.image;
        document.getElementById("postExcerptInput").value = post.excerpt;
        document.getElementById("postContentEditor").innerHTML = post.content;
        document.getElementById("postTagsInput").value = post.tags
          ? post.tags.join(", ")
          : "";
        document.getElementById("postFormTitle").textContent = "Edit Post";

        // Switch to new post section
        document
          .querySelectorAll(".admin-nav-link")
          .forEach((link) => link.classList.remove("active"));
        document
          .querySelector('[data-section="new-post"]')
          .classList.add("active");
        document
          .querySelectorAll(".admin-section")
          .forEach((section) => section.classList.remove("active"));
        document.getElementById("new-postSection").classList.add("active");
      }

      // Delete Post
      function deletePost(id) {
        if (!confirm("Are you sure you want to delete this post?")) return;

        posts = posts.filter((p) => p.id !== id);
        delete comments[id];
        saveData();
        renderAdminPosts();
        updateStats();
        alert("Post deleted successfully!");
      }

      // Handle Post Submit
      function handlePostSubmit(e) {
        e.preventDefault();

        const editId = document.getElementById("editPostId").value;
        const title = document.getElementById("postTitleInput").value;
        const category = document.getElementById("postCategoryInput").value;
        const author = document.getElementById("postAuthorInput").value;
        const image =
          document.getElementById("postImageInput").value ||
          "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&q=80";
        const excerpt = document.getElementById("postExcerptInput").value;
        const content = document.getElementById("postContentEditor").innerHTML;
        const tagsInput = document.getElementById("postTagsInput").value;
        const tags = tagsInput ? tagsInput.split(",").map((t) => t.trim()) : [];

        const postData = {
          title,
          category,
          author,
          image,
          excerpt,
          content,
          tags,
          date: new Date().toISOString().split("T")[0],
          views: 0,
        };

        if (editId) {
          // Edit existing post
          const index = posts.findIndex((p) => p.id === parseInt(editId));
          posts[index] = { ...posts[index], ...postData };
          alert("Post updated successfully!");
        } else {
          // Create new post
          const newId =
            posts.length > 0 ? Math.max(...posts.map((p) => p.id)) + 1 : 1;
          posts.push({ id: newId, ...postData });
          alert("Post created successfully!");
        }

        saveData();
        document.getElementById("postForm").reset();
        document.getElementById("editPostId").value = "";
        document.getElementById("postFormTitle").textContent =
          "Create New Post";
        document.getElementById("postContentEditor").innerHTML =
          "<p>Start writing your post content here...</p>";

        renderAdminPosts();
        renderBlogPosts();
      }

      // Editor Commands
      function handleEditorCommand(e) {
        e.preventDefault();
        const command = e.currentTarget.dataset.command;

        if (command === "createLink") {
          const url = prompt("Enter URL:");
          if (url) {
            document.execCommand(command, false, url);
          }
        } else {
          document.execCommand(command, false, null);
        }

        document.getElementById("postContentEditor").focus();
      }

      // Render Admin Comments
      function renderAdminComments() {
        const container = document.getElementById("adminCommentsTable");
        const allComments = [];

        Object.keys(comments).forEach((postId) => {
          const post = posts.find((p) => p.id === parseInt(postId));
          if (post) {
            comments[postId].forEach((comment, index) => {
              allComments.push({
                ...comment,
                postTitle: post.title,
                postId,
                commentIndex: index,
              });
            });
          }
        });

        if (allComments.length === 0) {
          container.innerHTML =
            '<p style="text-align: center; color: var(--light-text); padding: 40px;">No comments yet.</p>';
          return;
        }

        container.innerHTML = allComments
          .map(
            (comment) => `
                <div class="admin-comment">
                    <div class="admin-comment-content">
                        <div class="admin-comment-meta">
                            <strong>${comment.name}</strong> on <em>${comment.postTitle}</em> • ${formatDate(comment.date)}
                        </div>
                        <p class="admin-comment-text">${comment.text}</p>
                    </div>
                    <div class="admin-comment-actions">
                        <button class="action-btn btn-delete" onclick="deleteComment('${comment.postId}', ${comment.commentIndex})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `,
          )
          .join("");
      }

      // Delete Comment
      function deleteComment(postId, index) {
        if (!confirm("Delete this comment?")) return;

        comments[postId].splice(index, 1);
        if (comments[postId].length === 0) {
          delete comments[postId];
        }
        saveData();
        renderAdminComments();
        updateStats();
      }

      // Update Statistics
      function updateStats() {
        const totalComments = Object.values(comments).reduce(
          (sum, arr) => sum + arr.length,
          0,
        );
        const totalViews = posts.reduce(
          (sum, post) => sum + (post.views || 0),
          0,
        );

        document.getElementById("totalPosts").textContent = posts.length;
        document.getElementById("totalComments").textContent = totalComments;
        document.getElementById("totalViews").textContent =
          totalViews.toLocaleString();
      }

      // Utility Functions
      function formatDate(dateString) {
        const date = new Date(dateString);
        const options = { year: "numeric", month: "long", day: "numeric" };
        return date.toLocaleDateString("en-US", options);
      }

      function calculateReadTime(content) {
        const wordsPerMinute = 200;
        const text = content.replace(/<[^>]*>/g, "");
        const words = text.split(/\s+/).length;
        const minutes = Math.ceil(words / wordsPerMinute);
        return `${minutes} min read`;
      }