const Complaint=require('../models/Complaint');



// Apply Complaint Page
exports.applyComplaintPage=async (req, res) => {
    res.render("apply-complaint",{title:"APPLY COMPLAINT"});
};




// Submit Complaint
exports.submitComplaint=async (req, res) => {
    if (!req.user) {
        res.cookie('flash', JSON.stringify({error: 'Please login to submit a complaint'}), { 
            maxAge: 5000, // 5 seconds
            httpOnly: false 
        });
        return res.redirect('/apply-complaint');
    }
    
    let user;
    try {
        user = req.user;
    } catch (e) {
        res.cookie('flash', JSON.stringify({error: 'Invalid session. Please login again.'}), { 
            maxAge: 5000,
            httpOnly: false 
        });
        return res.redirect('/apply-complaint');
    }
    
    const { studentName, roomNumber, category, priority, description, contactNumber } = req.body;
    
    try {
        const newComplaint = new Complaint({
            id: Date.now().toString(),
            studentName,
            roomNumber,
            category,
            priority,
            description,
            contactNumber,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email
            },
            status: 'pending'
        });
        
        await newComplaint.save();
        
        // Set success flash message
        res.cookie('flash', JSON.stringify({success: 'Complaint submitted successfully!'}), { 
            maxAge: 5000,
            httpOnly: false 
        });
        res.redirect('/previous-complaints');
    } catch (error) {
        console.error('Error submitting complaint:', error);
        res.cookie('flash', JSON.stringify({error: 'Failed to submit complaint. Please try again.'}), { 
            maxAge: 5000,
            httpOnly: false 
        });
        res.redirect('/apply-complaint');
    }
};





// Previous Complaints
exports.previousComplaints=async (req, res) => {
    try {
        // Filter complaints for the current user
        let userComplaints = [];
        if (req.user) {
            try {
                const user = req.user;
                userComplaints = await Complaint.find({ 'user.id': user.id });
            } catch (e) {
                // If cookie is invalid, show empty list
                userComplaints = [];
            }
        }
        
        res.render("previous-complaints",{title:"PREVIOUS COMPLAINTS", complaints: userComplaints});
    } catch (error) {
        console.error('Error fetching complaints:', error);
        res.render("previous-complaints",{title:"PREVIOUS COMPLAINTS", complaints: []});
    }
};