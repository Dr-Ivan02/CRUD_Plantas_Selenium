import { createRegisterController } from './controllers/register.controller.js';
import * as session from './models/session.model.js';

createRegisterController({ session });
