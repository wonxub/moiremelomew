const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

exports.handler = async (event, context) => {
    const { httpMethod, body } = event;

    try {
        if (httpMethod === 'POST') {
            const data = JSON.parse(body);
            const { postId, authorName, content } = data;

            await prisma.comment.create({
                data: {
                    post_id: parseInt(postId),
                    author_name: authorName,
                    content: content
                }
            });

            return {
                statusCode: 201,
                body: JSON.stringify({ message: "Comment added" })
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
