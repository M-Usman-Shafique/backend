// backend/app.js
import { app } from "./src/configs/express.js";
import routes from "./src/routes/router.js";

app.use(routes);

app.get("/", (req, res) => {
  res.send("Hi Express");
});
