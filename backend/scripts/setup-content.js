const db = require('../config/db');

const faqDrafts = [
    ['faq', 'how-do-i-create-an-account', 'account', 'How do I create an account?', 'Click the "Sign Up" button in the top right corner of any page. You can sign up using your email address or connect with Google or Facebook. After providing your details, you will receive a verification email to activate your account.'],
    ['faq', 'is-registration-free', 'account', 'Is registration free?', 'Yes, creating an account on our marketplace is completely free for both buyers and sellers. There are no hidden fees or monthly charges for basic account features.'],
    ['faq', 'how-do-i-reset-my-password', 'account', 'How do I reset my password?', 'Click "Forgot Password" on the login page, enter your registered email address, and follow the instructions sent to your inbox. The password reset link is valid for 24 hours.'],
    ['faq', 'how-do-i-place-an-order', 'buying', 'How do I place an order?', 'Browse products, click "Add to Cart" for desired items, then proceed to checkout. Enter your shipping address, select payment method, and confirm your order. You will receive an order confirmation email.'],
    ['faq', 'can-i-modify-or-cancel-my-order', 'buying', 'Can I modify or cancel my order?', 'You can modify or cancel your order within 1 hour of placing it from your Orders page. After 1 hour, please contact the seller directly to request changes.'],
    ['faq', 'how-do-i-start-selling', 'selling', 'How do I start selling?', 'Go to your dashboard and click "Become a Seller". Complete your seller profile, verify your identity, and you can start listing products immediately. We recommend reading our seller guidelines first.'],
    ['faq', 'what-are-the-seller-fees', 'selling', 'What are the seller fees?', 'We charge a 5% commission on each successful sale. There are no listing fees, monthly subscription fees, or hidden charges. Payment processing fees are separate and vary by payment method.'],
    ['faq', 'how-do-i-list-a-product', 'selling', 'How do I list a product?', 'Go to your seller dashboard, click "Add Product", fill in the product details (title, description, price, category), upload high-quality images, set shipping options, and publish your listing.'],
    ['faq', 'what-payment-methods-are-accepted', 'payments', 'What payment methods are accepted?', 'We accept credit/debit cards (Visa, MasterCard, American Express), PayPal, Apple Pay, Google Pay, and bank transfers. Available payment methods may vary by region.'],
    ['faq', 'is-my-payment-information-secure', 'payments', 'Is my payment information secure?', 'Yes, we use industry-standard SSL encryption and never store your full payment details on our servers. All transactions are processed through PCI-compliant payment gateways.'],
    ['faq', 'how-long-does-shipping-take', 'shipping', 'How long does shipping take?', 'Shipping times vary by seller location and shipping method. Domestic orders typically arrive in 3-7 business days. International shipping can take 7-21 business days. Exact delivery estimates are shown at checkout.'],
    ['faq', 'how-do-i-track-my-order', 'shipping', 'How do I track my order?', 'Once your order ships, you will receive a tracking number via email. You can also view tracking information in your Orders section. Click on the order details to see real-time updates.'],
    ['faq', 'what-is-your-return-policy', 'returns', 'What is your return policy?', 'We offer a 30-day return policy for most items. Items must be in original condition with all tags attached. Some categories (like personalized items) may have different return policies.'],
    ['faq', 'how-do-i-return-an-item', 'returns', 'How do I return an item?', 'Go to your Orders page, select the item you want to return, choose a reason, and print the return label. Pack the item securely, attach the label, and drop it off at the designated carrier location.'],
    ['help_faq', 'how-do-i-track-my-order', 'Orders & Shipping', 'How do I track my order?', 'You can track your order by going to "My Orders" in your dashboard. Click on the order you want to track and you\'ll see real-time updates on its status and location.'],
    ['help_faq', 'can-i-change-my-shipping-address-after-ordering', 'Orders & Shipping', 'Can I change my shipping address after ordering?', 'Yes, but only if your order hasn\'t shipped yet. Go to "My Orders", select the order, and click "Edit Shipping Address". Once shipped, contact our support team.'],
    ['help_faq', 'what-are-the-delivery-times', 'Orders & Shipping', 'What are the delivery times?', 'Standard delivery takes 3-5 business days. Express delivery takes 1-2 business days. International shipping varies by destination, typically 7-14 business days.'],
    ['help_faq', 'what-payment-methods-do-you-accept', 'Payments & Refunds', 'What payment methods do you accept?', 'We accept all major credit cards (Visa, Mastercard, American Express), PayPal, Apple Pay, Google Pay, and bank transfers.'],
    ['help_faq', 'when-will-i-receive-my-refund', 'Payments & Refunds', 'When will I receive my refund?', 'Refunds are processed within 3-5 business days after we receive your return. The money will be credited back to your original payment method.'],
    ['help_faq', 'how-do-i-request-a-refund', 'Payments & Refunds', 'How do I request a refund?', 'Go to "My Orders", select the item you want to return, click "Request Refund", fill out the form, and submit. We\'ll send you a return label via email.'],
    ['help_faq', 'how-do-i-verify-my-account', 'Account & Security', 'How do I verify my account?', 'After registering, check your email for a verification link. Click the link to verify your account. If you didn\'t receive it, go to Settings > Resend Verification Email.'],
    ['help_faq', 'i-forgot-my-password-what-should-i-do', 'Account & Security', 'I forgot my password. What should I do?', 'Click "Forgot Password" on the login page, enter your email, and we\'ll send you a password reset link within minutes.'],
    ['help_faq', 'how-do-i-enable-two-factor-authentication', 'Account & Security', 'How do I enable two-factor authentication?', 'Go to Settings > Security > Two-Factor Authentication. Follow the instructions to set up 2FA using your phone or authenticator app.'],
    ['help_faq', 'how-do-i-become-a-seller', 'Selling on MarketLink', 'How do I become a seller?', 'Click "Become a Seller" in the navigation menu, complete the registration form, verify your identity, and set up your payment method. Approval typically takes 1-2 business days.'],
    ['help_faq', 'what-are-the-seller-fees', 'Selling on MarketLink', 'What are the seller fees?', 'We charge a 10% commission on each sale plus a small payment processing fee (2.9% + $0.30 per transaction). No monthly fees or listing fees.'],
    ['help_faq', 'how-do-i-list-a-product', 'Selling on MarketLink', 'How do I list a product?', 'After becoming a seller, go to your Seller Dashboard > Products > Add New Product. Fill in the product details, upload images, set pricing, and publish.']
];
const helpTipDrafts = [
    ['buyer-product-research', 'buyers', 'Tips for Buyers', 'Read product descriptions carefully, check seller information, and review return policies before purchasing.'],
    ['seller-listing-quality', 'sellers', 'Tips for Sellers', 'Use clear product images, provide accurate descriptions, and respond promptly to buyer inquiries.'],
    ['account-security-basics', 'security', 'Security Tips', 'Never share your password, use a unique password, and report suspicious activity.']
];

const helpArticleDrafts = [
    ['getting-started-guide', 'General', 'Getting Started Guide', 'start begin new account register'],
    ['track-my-package', 'Orders', 'Track My Package', 'track order shipping delivery location'],
    ['request-a-refund', 'Returns', 'Request a Refund', 'refund return money back exchange'],
    ['seller-fees-breakdown', 'Selling', 'Seller Fees Breakdown', 'fees commission selling costs'],
    ['payment-methods', 'Payments', 'Payment Methods', 'payment pay credit card paypal'],
    ['account-security', 'Security', 'Account Security', 'security password 2fa authentication'],
    ['shipping-rates', 'Shipping', 'Shipping Rates', 'shipping delivery cost rates international'],
    ['product-returns-policy', 'Returns', 'Product Returns Policy', 'return policy exchange warranty']
];

const seed = async () => {
    const connection = await db.getConnection();
    let transactionStarted = false;
    try {
        await connection.query(`
            CREATE TABLE IF NOT EXISTS site_content (
                id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
                content_type ENUM('faq', 'help_faq', 'help_article', 'help_tip') NOT NULL,
                slug VARCHAR(191) NOT NULL,
                category VARCHAR(100) NOT NULL,
                title VARCHAR(255) NOT NULL,
                body TEXT NOT NULL,
                keywords TEXT NULL,
                status ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
                sort_order INT UNSIGNED NOT NULL DEFAULT 0,
                published_at DATETIME NULL,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
                UNIQUE KEY uq_site_content_type_slug (content_type, slug),
                KEY idx_site_content_publication (content_type, status, sort_order)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        `);
        await connection.query(`
            ALTER TABLE site_content
            MODIFY content_type ENUM('faq', 'help_faq', 'help_article', 'help_tip') NOT NULL
        `);
        await connection.query(`
            CREATE TABLE IF NOT EXISTS support_messages (
                id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
                name VARCHAR(120) NOT NULL,
                email VARCHAR(254) NOT NULL,
                subject VARCHAR(200) NOT NULL,
                message TEXT NOT NULL,
                status ENUM('open', 'closed') NOT NULL DEFAULT 'open',
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
                KEY idx_support_messages_status_created (status, created_at)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        `);

        await connection.beginTransaction();
        transactionStarted = true;
        let inserted = 0;
        for (const [index, [contentType, slug, category, title, body]] of faqDrafts.entries()) {
            const [result] = await connection.query(
                `INSERT IGNORE INTO site_content
                    (content_type, slug, category, title, body, status, sort_order)
                 VALUES (?, ?, ?, ?, ?, 'draft', ?)`,
                [contentType, slug, category, title, body, index + 1]
            );
            inserted += result.affectedRows;
        }
        for (const [index, [slug, category, title, body]] of helpTipDrafts.entries()) {
            const [result] = await connection.query(
                `INSERT IGNORE INTO site_content
                    (content_type, slug, category, title, body, status, sort_order)
                 VALUES ('help_tip', ?, ?, ?, ?, 'draft', ?)`,
                [slug, category, title, body, index + 1]
            );
            inserted += result.affectedRows;
        }
        for (const [index, [slug, category, title, keywords]] of helpArticleDrafts.entries()) {
            const [result] = await connection.query(
                `INSERT IGNORE INTO site_content
                    (content_type, slug, category, title, body, keywords, status, sort_order)
                 VALUES ('help_article', ?, ?, ?, '', ?, 'draft', ?)`,
                [slug, category, title, keywords, index + 1]
            );
            inserted += result.affectedRows;
        }
        await connection.commit();
        console.log(`Content drafts ready; inserted ${inserted} new records.`);
    } catch (error) {
        if (transactionStarted) await connection.rollback();
        throw error;
    } finally {
        connection.release();
        await db.end();
    }
};

seed().catch((error) => {
    console.error('Failed to seed content drafts:', error);
    process.exitCode = 1;
});
