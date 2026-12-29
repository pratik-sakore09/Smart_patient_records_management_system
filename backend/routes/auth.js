const express = require('express');
const router = express.Router(); // Express Router: Role Authentication

const USERS = [ // RBAC User Role Profiles
    {
        id: 'doctor',
        name: 'Dr. Pratik Sakore',
        role: 'Doctor',
        title: 'Attending Cardiologist',
        department: 'Cardiology & Internal Medicine',
        license: 'DOC-2026-08',
        pin: '1234',
        avatar: 'DR',
        permissions: ['view_patients', 'add_patients', 'add_visits', 'add_medicines', 'view_dashboard', 'view_reports']
    },
    {
        id: 'receptionist',
        name: 'Priya Sharma',
        role: 'Receptionist',
        title: 'Front Desk Executive',
        department: 'Patient Admissions & Helpdesk',
        license: 'REC-2026-01',
        pin: '0000',
        avatar: 'REC',
        permissions: ['view_patients', 'add_patients', 'search_patients', 'view_dashboard']
    },
    {
        id: 'admin',
        name: 'System Administrator',
        role: 'Administrator',
        title: 'Chief Medical Administrator',
        department: 'Hospital Administration & Governance',
        license: 'ADM-2026-00',
        pin: '9999',
        avatar: 'ADM',
        permissions: ['view_patients', 'add_patients', 'add_visits', 'add_medicines', 'delete_patients', 'reactivate_patients', 'view_dashboard', 'view_reports', 'view_audit', 'admin_settings']
    }
];

router.get('/roles', (req, res) => { // REST API Endpoint (GET): Fetch Roles
    res.json(USERS.map(u => ({
        id: u.id,
        name: u.name,
        role: u.role,
        title: u.title,
        department: u.department,
        avatar: u.avatar,
        defaultPin: u.pin,
        permissions: u.permissions
    })));
});

router.post('/login', (req, res) => { // REST API Endpoint (POST): PIN Authentication
    const { roleId, pin } = req.body;
    const user = USERS.find(u => u.id === roleId);

    if (!user) {
        return res.status(404).json({ error: 'User role not found' });
    }

    if (pin && pin !== user.pin) {
        return res.status(401).json({ error: 'Invalid PIN entered.' });
    }

    res.json({
        success: true,
        user: {
            id: user.id,
            name: user.name,
            role: user.role,
            title: user.title,
            department: user.department,
            license: user.license,
            avatar: user.avatar,
            permissions: user.permissions
        },
        token: `session_${user.id}_${Date.now()}`
    });
});

module.exports = router;
