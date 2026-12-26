export const login = async (req, res) => {
    const {email} = req.body;
    // login logic
      // TODO: Verify credentials against RDS users table
  res.status(200).json({
    success: true,
    data: {
      user: {
        id: 1,
        name: 'Demo Donor',
        email: email || 'donor@freshroute.org',
        role: 'DONOR',
        is_verified: true,
        ngo_id: null,
      },
      token: 'mock-jwt-token',
    },
  });
};

export const register = async (req, res) => {
    const {name, email, role, ngo_id} = req.body;
    // registration logic
      // TODO: Hash password and insert into RDS users table
        res.status(201).json({
            success: true,
            data: {
            user: {
                id: 1,
                name: name || 'Demo User',
                email: email || 'demo@freshroute.org',
                role: role || 'DONOR',
                is_verified: true,
                ngo_id: ngo_id || null,
            },
            token: 'mock-jwt-token',
            },
        });
};

export const getMe = async (req, res) => {
    // get user info logic
      // TODO: Return user attached by JWT auth middleware
  res.status(200).json({
    success: true,
    data: {
      id: 1,
      name: 'Demo Donor',
      email: 'donor@freshroute.org',
      role: 'DONOR',
      is_verified: true,
      ngo_id: null,
    },
  });
};
