import * as express from 'express';
import {Express} from 'express';
import * as path from "path";

const routes = {
    home: "/"
};

export const loadRoutes = (app: Express) =>
{
    app.get(routes.home, express.static(path.resolve(__dirname, '..', 'client')));
};
