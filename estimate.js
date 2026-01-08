// Moire Melomew - Estimate & Contact Script
// Uses Firestore to store estimate requests and contact inquiries

// Initialize Firestore (assuming Firebase SDK is loaded via CDN)
const db = typeof firebase !== 'undefined' ? firebase.firestore() : null;

const Estimate = {
    // Save a new estimate/contact request
    async createEstimate(estimateData) {
        if (!db) {
            console.warn("Firestore not initialized, using console log for simulation.");
            console.log("Simulated Estimate Data:", estimateData);
            return "simulated_id";
        }
        try {
            const docRef = await db.collection("estimates").add({
                ...estimateData,
                status: 'pending',
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            console.log("Estimate submitted with ID: ", docRef.id);
            return docRef.id;
        } catch (error) {
            console.error("Error submitting estimate: ", error);
            throw error;
        }
    }
};

// UI Handlers
document.addEventListener('DOMContentLoaded', () => {
    const estimateForm = document.getElementById('estimateForm');
    const contactForm = document.getElementById('contactForm');

    // Service Page Estimate Form
    if (estimateForm) {
        estimateForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(estimateForm);
            const data = {
                type: 'estimate',
                serviceType: formData.get('serviceType'),
                spaceType: formData.get('spaceType'),
                name: formData.get('name'),
                contact: formData.get('contact'),
                message: formData.get('message')
            };

            try {
                await Estimate.createEstimate(data);
                alert('견적 신청이 성공적으로 접수되었습니다. 담당 디자이너가 곧 연락드리겠습니다.');
                estimateForm.reset();
            } catch (error) {
                alert('연결 오류로 인해 신청이 반려되었습니다. 다시 시도해주시거나 카카오톡으로 문의해주세요.');
            }
        });
    }

    // Contact Page Form
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(contactForm);
            const data = {
                type: 'inquiry',
                name: formData.get('name'),
                contact: formData.get('contact'),
                message: formData.get('message')
            };

            try {
                await Estimate.createEstimate(data);
                alert('문의가 접수되었습니다. 최대한 빠르게 답변드리겠습니다.');
                contactForm.reset();
            } catch (error) {
                alert('오류가 발생했습니다. 잠시 후 다시 시도해주시거나 이메일을 이용해주세요.');
            }
        });
    }
});
