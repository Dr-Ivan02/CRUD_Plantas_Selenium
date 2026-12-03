import { createPlantsController } from './controllers/plants.controller.js';
import { createPlantsModel } from './models/plants.model.js';
import * as session from './models/session.model.js';

createPlantsController({ model: createPlantsModel(), session }).start();
