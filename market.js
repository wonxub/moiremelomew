// Moire Melomew - Market Board Script (Netlify & Neon Version)

const Market = {
    // API Base URL
    apiBase: '/api/posts',

    // Helper: File to Base64
    toBase64: file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    }),

    // Save a new post
    async createPost(postData) {
        try {
            const response = await fetch(this.apiBase, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(postData)
            });
            if (!response.ok) throw new Error('Post creation failed');
            const result = await response.json();
            return result.id;
        } catch (error) {
            console.error("Error adding post: ", error);
            throw error;
        }
    },

    // Get all posts
    async getAllPosts() {
        try {
            const response = await fetch(this.apiBase);
            if (!response.ok) throw new Error('Failed to fetch posts');
            return await response.json();
        } catch (error) {
            console.error("Error getting posts: ", error);
            // Mock data for fallback
            return [
                { id: '1', title: '빈티지 원목 테이블', price: 150000, content: '사용감 적은 원목 테이블입니다.', image_url: 'https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=800&q=80' }
            ];
        }
    },

    // Get a single post by ID (includes comments)
    async getPostById(id) {
        try {
            const response = await fetch(`${this.apiBase}/${id}`);
            if (!response.ok) throw new Error('Failed to fetch post detail');
            return await response.json();
        } catch (error) {
            console.error("Error getting post: ", error);
            return null;
        }
    },

    // Add a comment
    async addComment(postId, authorName, content) {
        try {
            const response = await fetch('/api/comments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ postId, authorName, content })
            });
            return response.ok;
        } catch (error) {
            console.error("Error adding comment: ", error);
            return false;
        }
    }
};

// UI Handlers
document.addEventListener('DOMContentLoaded', async () => {
    const marketGrid = document.getElementById('marketGrid');
    const marketDetail = document.getElementById('marketDetail');
    const writeForm = document.getElementById('marketWriteForm');

    // List View
    if (marketGrid) {
        const posts = await Market.getAllPosts();
        marketGrid.innerHTML = posts.map(post => `
            <article class="product-card">
                <a href="market-detail.html?id=${post.id}">
                    <div class="product-image">
                        <img src="${post.image_url || 'https://via.placeholder.com/400'}" alt="${post.title}" style="width:100%; height:100%; object-fit:cover;">
                    </div>
                    <div class="product-info">
                        <h3 class="product-name">${post.title}</h3>
                        <div class="product-price">
                            <span class="price-sale">₩${post.price?.toLocaleString()}</span>
                        </div>
                    </div>
                </a>
            </article>
        `).join('');
    }

    // Detail View
    if (marketDetail) {
        const urlParams = new URLSearchParams(window.location.search);
        const postId = urlParams.get('id');
        if (postId) {
            const post = await Market.getPostById(postId);
            if (post) {
                marketDetail.innerHTML = `
                    <div class="brand-story-grid">
                        <div class="brand-story-image">
                            <img src="${post.image_url || 'https://via.placeholder.com/800'}" alt="${post.title}">
                        </div>
                        <div class="brand-story-content">
                            <h1 class="brand-story-title text-serif">${post.title}</h1>
                            <p class="price-sale" style="font-size:var(--text-2xl); margin-bottom:var(--space-xl)">₩${post.price?.toLocaleString()}</p>
                            <div class="brand-story-text">
                                ${post.content}
                            </div>
                            
                            <!-- Comment Section -->
                            <div class="comment-section" style="margin-top: var(--space-2xl); padding-top: var(--space-xl); border-top: 1px solid var(--color-border);">
                                <h3 class="text-serif" style="margin-bottom: var(--space-lg);">Comments</h3>
                                <div id="commentList" style="margin-bottom: var(--space-xl);">
                                    ${post.comments?.map(c => `
                                        <div class="comment-item" style="margin-bottom: var(--space-md); padding: var(--space-md); background: var(--color-off-white); border-radius: var(--radius-sm);">
                                            <p style="font-weight: 500; font-size: var(--text-sm); margin-bottom: 4px;">${c.author_name}</p>
                                            <p style="font-size: var(--text-base);">${c.content}</p>
                                        </div>
                                    `).join('') || '<p>첫 댓글을 남겨보세요.</p>'}
                                </div>
                                <form id="commentForm" class="contact-form">
                                    <input type="text" id="commentAuthor" class="form-input" placeholder="이름" required style="margin-bottom: 8px;">
                                    <textarea id="commentContent" class="form-textarea" placeholder="댓글을 입력하세요" rows="3" required style="margin-bottom: 8px;"></textarea>
                                    <button type="submit" class="btn btn-primary btn-sm">댓글 등록</button>
                                </form>
                            </div>

                            <div class="brand-story-actions" style="margin-top:var(--space-2xl)">
                                <a href="contact.html?market_id=${post.id}" class="btn btn-primary btn-full">구매 문의하기</a>
                                <a href="market.html" class="btn btn-secondary">목록으로</a>
                            </div>
                        </div>
                    </div>
                `;

                // Comment Submission
                const commentForm = document.getElementById('commentForm');
                if (commentForm) {
                    commentForm.addEventListener('submit', async (e) => {
                        e.preventDefault();
                        const author = document.getElementById('commentAuthor').value;
                        const content = document.getElementById('commentContent').value;
                        const success = await Market.addComment(postId, author, content);
                        if (success) {
                            alert('댓글이 등록되었습니다.');
                            window.location.reload();
                        } else {
                            alert('오류가 발생했습니다.');
                        }
                    });
                }
            } else {
                marketDetail.innerHTML = '<p>게시글을 찾을 수 없습니다.</p>';
            }
        }
    }

    // Write View
    if (writeForm) {
        const imageFileInput = document.getElementById('imageFile');
        const imagePreview = document.getElementById('imagePreview');

        // Preview handling
        imageFileInput?.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (file) {
                const previewUrl = await Market.toBase64(file);
                const img = imagePreview.querySelector('img');
                img.src = previewUrl;
                imagePreview.style.display = 'block';
            }
        });

        writeForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(writeForm);
            const file = formData.get('imageFile');

            let imageUrl = '';
            if (file && file.size > 0) {
                imageUrl = await Market.toBase64(file);
            }

            const postData = {
                title: formData.get('title'),
                price: parseInt(formData.get('price')),
                content: formData.get('content'),
                imageUrl: imageUrl,
                authorName: '사용자' // 기본값
            };

            try {
                const id = await Market.createPost(postData);
                alert('게시글이 등록되었습니다.');
                window.location.href = 'market.html';
            } catch (error) {
                alert('등록 중 오류가 발생했습니다. ' + error.message);
            }
        });
    }
});
