const db = require('../config/db');

const addressFields = [
    'label',
    'fullName',
    'phone',
    'streetAddress',
    'apartment',
    'city',
    'state',
    'zipCode',
    'country'
];

const normalizeAddress = (body = {}) => {
    const values = {};
    for (const field of addressFields) {
        values[field] = typeof body[field] === 'string' ? body[field].trim() : '';
    }

    if (!values.label) values.label = 'Home';
    if (!values.apartment) values.apartment = null;
    return values;
};

const validateAddress = (address) => {
    const requiredFields = ['fullName', 'phone', 'streetAddress', 'city', 'state', 'zipCode', 'country'];
    return requiredFields.every((field) => address[field])
        && address.fullName.length <= 150
        && address.phone.length <= 30
        && address.streetAddress.length <= 255
        && (!address.apartment || address.apartment.length <= 255)
        && address.city.length <= 100
        && address.state.length <= 100
        && address.zipCode.length <= 20
        && address.country.length <= 100
        && address.label.length <= 50;
};

const listAddresses = async (req, res) => {
    try {
        const [addresses] = await db.query(
            'SELECT id, label, full_name, phone, street_address, apartment, city, state, zip_code, country, is_default, created_at FROM user_addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
            [req.user.id]
        );
        res.json(addresses);
    } catch (error) {
        console.error('Error fetching saved addresses:', error);
        res.status(500).json({ message: 'Error fetching saved addresses' });
    }
};

const createAddress = async (req, res) => {
    const body = req.body || {};
    const address = normalizeAddress(body);
    if (!validateAddress(address)) {
        return res.status(400).json({ message: 'Provide valid values for all required address fields' });
    }

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        const [existing] = await connection.query(
            'SELECT id FROM user_addresses WHERE user_id = ? FOR UPDATE',
            [req.user.id]
        );
        const isDefault = body.isDefault === true || existing.length === 0;
        if (isDefault) {
            await connection.query(
                'UPDATE user_addresses SET is_default = FALSE WHERE user_id = ?',
                [req.user.id]
            );
        }

        const [result] = await connection.query(
            'INSERT INTO user_addresses (user_id, label, full_name, phone, street_address, apartment, city, state, zip_code, country, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                req.user.id,
                address.label,
                address.fullName,
                address.phone,
                address.streetAddress,
                address.apartment,
                address.city,
                address.state,
                address.zipCode,
                address.country,
                isDefault
            ]
        );
        await connection.commit();
        res.status(201).json({ message: 'Address saved', addressId: result.insertId });
    } catch (error) {
        await connection.rollback();
        console.error('Error saving address:', error);
        res.status(500).json({ message: 'Error saving address' });
    } finally {
        connection.release();
    }
};

const updateAddress = async (req, res) => {
    const body = req.body || {};
    const address = normalizeAddress(body);
    if (!validateAddress(address)) {
        return res.status(400).json({ message: 'Provide valid values for all required address fields' });
    }

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        const [existing] = await connection.query(
            'SELECT id, is_default FROM user_addresses WHERE id = ? AND user_id = ? FOR UPDATE',
            [req.params.id, req.user.id]
        );
        if (existing.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Address not found' });
        }

        const isDefault = body.isDefault === true
            || (body.isDefault !== false && Boolean(existing[0].is_default));
        if (isDefault) {
            await connection.query(
                'UPDATE user_addresses SET is_default = FALSE WHERE user_id = ?',
                [req.user.id]
            );
        }
        await connection.query(
            'UPDATE user_addresses SET label = ?, full_name = ?, phone = ?, street_address = ?, apartment = ?, city = ?, state = ?, zip_code = ?, country = ?, is_default = ? WHERE id = ? AND user_id = ?',
            [
                address.label,
                address.fullName,
                address.phone,
                address.streetAddress,
                address.apartment,
                address.city,
                address.state,
                address.zipCode,
                address.country,
                isDefault,
                req.params.id,
                req.user.id
            ]
        );
        await connection.commit();
        res.json({ message: 'Address updated' });
    } catch (error) {
        await connection.rollback();
        console.error('Error updating saved address:', error);
        res.status(500).json({ message: 'Error updating saved address' });
    } finally {
        connection.release();
    }
};

const deleteAddress = async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        const [addresses] = await connection.query(
            'SELECT id, is_default FROM user_addresses WHERE id = ? AND user_id = ? FOR UPDATE',
            [req.params.id, req.user.id]
        );
        if (addresses.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Address not found' });
        }

        await connection.query(
            'DELETE FROM user_addresses WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );
        if (addresses[0].is_default) {
            const [nextAddress] = await connection.query(
                'SELECT id FROM user_addresses WHERE user_id = ? ORDER BY created_at ASC LIMIT 1 FOR UPDATE',
                [req.user.id]
            );
            if (nextAddress.length > 0) {
                await connection.query(
                    'UPDATE user_addresses SET is_default = TRUE WHERE id = ? AND user_id = ?',
                    [nextAddress[0].id, req.user.id]
                );
            }
        }

        await connection.commit();
        res.json({ message: 'Address deleted' });
    } catch (error) {
        await connection.rollback();
        console.error('Error deleting saved address:', error);
        res.status(500).json({ message: 'Error deleting saved address' });
    } finally {
        connection.release();
    }
};

module.exports = { listAddresses, createAddress, updateAddress, deleteAddress };
