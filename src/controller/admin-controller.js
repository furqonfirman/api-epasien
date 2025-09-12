import adminService from "../service/admin-service.js";

const login = async (req, res, next) => {
    try {
        const result = await adminService.login(req.body);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export default {
    login
}