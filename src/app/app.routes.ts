import { Routes } from '@angular/router';
import {Home}from './page/home/home';
import { Product } from './page/product/product';
import { About } from './page/about/about';
import { Contact } from './page/contact/contact';
import { Login } from './page/login/login';
import { Register } from './page/register/register';
import { Report } from './page/report/report';
import { Plastic } from './page/plastic/plastic';
import { EWaste } from './page/e-waste/e-waste';
import { Success } from './page/success/success';
import { authGuard } from './guards/auth.guard';
import { Geoclean } from './page/geoclean/geoclean';
import { Admin } from './page/admin/admin';
import { Driver } from './page/driver/driver';
import { adminGuard } from './guards/admin.guard';
import { driverGuard } from './guards/driver.guard';

export const routes: Routes = [
    {
        path:'',component:Home
    },
    {
        path:'home',component:Home
    },
    {
        path:'product',component:Product,canActivate: [authGuard]
    },
    {
        path:'about',component:About
    },
    {
        path:'contact',component:Contact
    },
    {
        path:'report',component:Report,canActivate: [authGuard]
    },
    {
        path:'geotag',component:Geoclean,canActivate: [authGuard]
    },
    {
       path:'getstarted',component:Login
    },
    {
        path:'signup',component:Register
    },
    {
        path:'how its works',component:About
    },
    {
        path:'plastic',component:Plastic,canActivate: [authGuard]
    },
   {
        path:'ewaste',component:EWaste,canActivate: [authGuard]
   },
   {
      path:'success',   component:Success,canActivate: [authGuard]
   },
   {
      path:'admin',component:Admin,canActivate: [adminGuard]
   },
   {
      path:'driver',component:Driver,canActivate: [driverGuard]
   }
   
];
