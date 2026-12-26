export const createRequest = (req, res) => {
    const {id: donation_id} = req.params;
    const {requested_qty} = req.body;

    // Create request logic
};

export const listRequests = (req, res) => {

}

export const approveRequest = (req, res) => {
    const {id} = req.params;

}
export const rejectRequest = (req, res) => {
    const {id} = req.params;

}
export const assignVolunteer = (req, res) => {
    const {id} = req.params;
    const {volunter_id} = req.body;
}
export const markCollected = (req, res) => {
    const {id} = req.params;
}
export const confirmRecipt = (req, res) => {
    const {id} = req.params;
    const {final_qty} = req.body;
}
