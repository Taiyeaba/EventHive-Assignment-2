import app from "./app";
import config from "./config";



const startServer = async () => {
  try {
   

    app.listen(config.port , () => {
      console.log(`Server Listening on PORT: ${config.port }`);
    });
  } catch (error) {
    console.error("Failed to connect server", error);
  }
};

startServer();