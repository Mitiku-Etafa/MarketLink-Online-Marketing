const normalizeRole = (role) => {
    if (typeof role !== 'string') return null;

    switch (role.toLowerCase()) {
        case 'buyer':
        case 'customer':
        case 'user':
            return 'user';
        case 'seller':
        case 'both':
        case 'admin':
            return role.toLowerCase();
        default:
            return null;
    }
};

module.exports = normalizeRole;
