import { createLoginController } from './controllers/login.controller.js';
import * as session from './models/session.model.js';

createLoginController({ session });
