const { User } = require('../models');
const { generateToken } = require('../config/jwt');
const { Op } = require('sequelize');

// Register
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    // Cek user exists
    const userExists = await User.findOne({ where: { email } });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    // Buat User
    const user = await User.create({ name, email, password, role });

    res.status(201).json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user.id),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login
exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ where: { email } });

    if (user && (await user.matchPassword(password))) {
      res.json({
        success: true,
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          token: generateToken(user.id),
        },
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password', 'verificationCode'] }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Send phone verification code
exports.sendVerificationCode = async (req, res) => {
  try {
    const { phone } = req.body;
    const userId = req.user.id;

    if (!phone) {
      return res.status(400).json({ 
        success: false,
        message: 'Phone number is required' 
      });
    }

    // Validasi format nomor telepon
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid phone number format' 
      });
    }

    // Cari user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    // Generate verification code (6 digits)
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Set masa berlaku kode (10 menit)
    const expirationTime = new Date(Date.now() + 10 * 60 * 1000);
    
    // Update user dengan kode verifikasi
    user.verificationCode = verificationCode;
    user.verificationCodeExpires = expirationTime;
    await user.save();

    // Simulasi pengiriman SMS
    console.log(`
==========================================
VERIFICATION CODE FOR ${phone}: ${verificationCode}
Valid for 10 minutes until ${expirationTime.toLocaleTimeString()}
==========================================
`);

    res.status(200).json({
      success: true,
      message: 'Verification code sent successfully',
      data: {
        expiresAt: expirationTime
      }
    });
  } catch (error) {
    console.error('Error in sendVerificationCode:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while sending verification code' 
    });
  }
};

// Verify phone with code
exports.verifyPhone = async (req, res) => {
  try {
    const { phone, code } = req.body;
    const userId = req.user.id;

    if (!phone || !code) {
      return res.status(400).json({ 
        success: false,
        message: 'Phone number and verification code are required' 
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    // Periksa apakah kode verifikasi cocok
    if (user.verificationCode !== code) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid verification code' 
      });
    }

    // Periksa masa berlaku kode
    if (new Date() > user.verificationCodeExpires) {
      return res.status(400).json({ 
        success: false,
        message: 'Verification code has expired' 
      });
    }

    // Update status verifikasi
    user.phone = phone;
    user.isPhoneVerified = true;
    user.verificationCode = null;
    user.verificationCodeExpires = null;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Phone number verified successfully',
      data: {
        phone: user.phone,
        isPhoneVerified: user.isPhoneVerified
      }
    });
  } catch (error) {
    console.error('Error in verifyPhone:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while verifying phone number' 
    });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, email, bio } = req.body;
    const userId = req.user.id;
    
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }
    
    // Jika mengganti email, cek apakah email sudah dipakai
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ where: { email } });
      if (emailExists) {
        return res.status(400).json({ 
          success: false,
          message: 'Email already exists' 
        });
      }
    }
    
    // Update data
    user.name = name || user.name;
    user.email = email || user.email;
    user.bio = bio || user.bio;
    
    await user.save();
    
    // Refresh user data tanpa password
    const updatedUser = await User.findByPk(user.id, {
      attributes: { exclude: ['password'] }
    });
    
    res.status(200).json({
      success: true,
      data: updatedUser
    });
  } catch (error) {
    console.error('Error in updateProfile:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while updating profile' 
    });
  }
};