export const createDonation = (req, res) => {
    const { food_category, total_qty, image_url, pickup_location, collection_deadline} = req.body;

}

export const listDonations = (req, res) => {
    const {location, category, deadlinebefore} = req.query;

}

export const getMyDonations = (req, res) => {

}

export const getDonationById = (req, res) => {
    const {id} = req.params;
    
}