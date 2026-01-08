const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

exports.handler = async (event, context) => {
    const { httpMethod, path, body } = event;
    const pathParts = path.split('/');
    const id = parseInt(pathParts[pathParts.length - 1]);

    try {
        // GET /api/posts
        if (httpMethod === 'GET' && !isNaN(id)) {
            // Get single post with comments
            const post = await prisma.post.findUnique({
                where: { id },
                include: {
                    comments: {
                        orderBy: { created_at: 'desc' }
                    }
                }
            });

            if (!post) return { statusCode: 404, body: JSON.stringify({ error: "Post not found" }) };

            return {
                statusCode: 200,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(post)
            };
        } else if (httpMethod === 'GET') {
            // List all posts
            const posts = await prisma.post.findMany({
                orderBy: { created_at: 'desc' }
            });
            return {
                statusCode: 200,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(posts)
            };
        }

        // POST /api/posts
        if (httpMethod === 'POST') {
            const data = JSON.parse(body);
            const { title, content, price, imageUrl, authorName, authorId } = data;

            const newPost = await prisma.post.create({
                data: {
                    title,
                    content,
                    price,
                    image_url: imageUrl,
                    author_name: authorName || '익명',
                    author_id: authorId ? parseInt(authorId) : null
                }
            });

            return {
                statusCode: 201,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: newPost.id })
            };
        }

        return { statusCode: 405, body: "Method Not Allowed" };
    } catch (error) {
        console.error(error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: error.message })
        };
    } finally {
        await prisma.$disconnect();
    }
};
