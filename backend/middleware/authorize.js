// import { User } from "../models/index.js"; // note .js extension

const authorize = (permissionName) => async (req, res, next) => {
  try {
    // const user = await User.findByPk(req.user.id, {
    //   include: {
    //     model: Role,
    //     include: Permission,
    //   },
    // });

    // if (!user) return res.status(404).json({ error: "User not found" });

    // const userPermissions = user.Role.Permissions.map((p) => p.name);
    // if (!userPermissions.includes(permissionName)) {
    //   return res.status(403).json({ error: "Forbidden: Access denied" });
    // }

    next();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export default authorize;
