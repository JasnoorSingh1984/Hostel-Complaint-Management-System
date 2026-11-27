const User=require('../models/User');
const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const fs=require('fs');
const path=require('path');





// ======================
// SIGNUP
// ======================

exports.signup =async (req, res) => {
    const { full_name, email, password } = req.body;
    
    try {
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        
        if (existingUser) {
            // Delete uploaded file if user already exists
            if (req.file) {
                fs.unlinkSync(req.file.path);
            }
            // Set flash error message and redirect back to signin
            res.cookie('flash', JSON.stringify({error: 'User already exists with this email'}), { 
                maxAge: 5000,
                httpOnly: false 
            });
            return res.redirect('/signin');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        // Create new user
        const newUser = new User({
            fullName: full_name,
            email,
            password: hashedPassword,
            profilePic: req.file ? req.file.filename : null
        });
        
        const savedUser = await newUser.save();
        
        // create jwt token
        const token = jwt.sign(
            { 
                id: savedUser._id.toString(),
                email: savedUser.email,
                full_name: savedUser.fullName,
                profilePic: savedUser.profilePic
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.cookie("token", token, {
            httpOnly: true
        });        
        
        res.redirect('/');
    } catch (error) {
        console.error('Error during signup:', error);
        // Delete uploaded file if there was an error
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }
        res.cookie('flash', JSON.stringify({error: 'Registration failed. Please try again.'}), { 
            maxAge: 5000,
            httpOnly: false 
        });
        res.redirect('/signin');
    }
};






// ======================
// SIGNIN
// ======================

exports.signin = async (req, res) => {
    const { email, password } = req.body;
    
    try {
        // Find user in MongoDB
        const user = await User.findOne({ email });
        
        if (user && await bcrypt.compare(password, user.password)) {
            
            const token = jwt.sign(
                { 
                    id: user._id.toString(),
                    email: user.email,
                    full_name: user.fullName,
                    profilePic: user.profilePic
                },
                "mysecretkey",
                { expiresIn: "1m" }
            );

            res.cookie("token", token, {
                httpOnly: true
            });

            return res.redirect('/');
        }else {
            res.cookie('flash', JSON.stringify({error: 'Invalid email or password'}), { 
                maxAge: 5000,
                httpOnly: false 
            });
            return res.redirect('/signin');
        }
    } catch (error) {
        console.error('Error during signin:', error);
        res.cookie('flash', JSON.stringify({error: 'Login failed. Please try again.'}), { 
            maxAge: 5000,
            httpOnly: false 
        });
        res.redirect('/signin');
    }
};



// ======================
// LOGOUT
// ======================

exports.logout =
(req, res) => {

    res.clearCookie(
        'token'
    );

    res.redirect('/');
};






// ======================
// DELETE USER
// ======================

exports.deleteUser=async (req, res) => {
    try {
        // Check if user is logged in
        if (!req.user) {
            res.cookie('flash', JSON.stringify({error: 'Please login to delete your account'}), { 
                maxAge: 5000,
                httpOnly: false 
            });
            return res.redirect('/signin');
        }

        let user;
        try {
            user = req.user;
        } catch (e) {
            res.cookie('flash', JSON.stringify({error: 'Invalid session. Please login again.'}), { 
                maxAge: 5000,
                httpOnly: false 
            });
            return res.redirect('/signin');
        }

        // Find user in database to get profilePic path
        const userToDelete = await User.findOne({ email: user.email });
        
        if (!userToDelete) {
            res.cookie('flash', JSON.stringify({error: 'User not found'}), { 
                maxAge: 5000,
                httpOnly: false 
            });
            return res.redirect('/');
        }

        // Delete profile picture file if it exists
        if (userToDelete.profilePic) {
            try {
                const filePath = path.join('uploads', userToDelete.profilePic);
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                    console.log('Profile picture deleted:', filePath);
                }
            } catch (fileError) {
                console.error('Error deleting profile picture:', fileError);
                // Continue with user deletion even if file deletion fails
            }
        }

        // Delete user from database
        await User.deleteOne({ email: user.email });

        // Clear user token (logout)
        res.clearCookie('token');

        // Set success message
        res.cookie('flash', JSON.stringify({success: 'Your account has been deleted successfully'}), { 
            maxAge: 5000,
            httpOnly: false 
        });

        res.redirect('/');
    } catch (error) {
        console.error('Error deleting user:', error);
        res.cookie('flash', JSON.stringify({error: 'Failed to delete account. Please try again.'}), { 
            maxAge: 5000,
            httpOnly: false 
        });
        res.redirect('/');
    }
};







// ======================
// GOOGLE PROFILE
// ======================

exports.profile=(req, res) => {
    if (req.user) {        
        // create jwt token
        const token = jwt.sign(
            {
                id: req.user._id.toString(),
                email: req.user.email,
                full_name: req.user.fullName,
                profilePic: req.user.profilePic
            },
            "mysecretkey",
            { expiresIn: "1h" }
        );

        res.cookie("token", token, {
            httpOnly: true
        });
        
        res.redirect('/');
    } else {
        res.redirect('/signin');
    }
};