import { Routes } from '@angular/router';
import { HomePageComponent, JobPageComponent, OfflinePageComponent } from 'components';
import { SearchPageComponent } from 'components';
import { ComicSearchDetailsComponent } from 'components';
import { DownloadsPageComponent } from 'components';
import { ComicDatabaseDetailsComponent } from 'components';
import { ReaderPageComponent } from 'components';
import { SettingsPageComponent } from 'components';
import { SeriesDetailsComponent } from 'components';
import { LogHistoryPageComponent } from 'components';
import { LibraryPageComponent } from 'components';
import { LoginPageComponent } from 'components';
import { authGuard } from './guard/auth.guard';
import { registerGuard } from './guard/register.guard';
import { RegisterPageComponent } from 'components';
import { UsersPageComponent } from 'components';
import { loginGuard } from './guard/login.guard';
import { UserPageComponent } from 'components';
import { DevicesPageComponent } from 'components';
import { UnsavedChangesGuard } from './guard/unsaved-changes-guard.guard';
import { libraryRedirectGuard } from './guard/library-redicrect-guard';
import { JobsPageComponent } from 'components';
import { ExceptionsPageComponent } from 'components';
import { ExceptionPageComponent } from 'components';
import { AdvanceLibraryPageComponent } from 'components';
import { advanceLibraryRedirectGuard } from './guard/advance-library-redirect-guard';
import { RequestsPageComponent } from 'components';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full',
  },
  {
    path: 'login',
    component: LoginPageComponent,
    title: 'Login',
    canActivate: [loginGuard],
  },
  {
    path: 'register',
    component: RegisterPageComponent,
    title: 'Register',
    canActivate: [registerGuard],
  },
  {
    path: 'offline',
    component: OfflinePageComponent,
    title: 'Offline',
  },
  {
    path: 'home',
    component: HomePageComponent,
    title: 'Home',
    canActivate: [authGuard],
  },
  {
    path: 'library',
    canActivate: [authGuard],
    children: [
      {
        path: '', // when hitting /library
        pathMatch: 'full',
        canActivate: [libraryRedirectGuard],
        component: LibraryPageComponent,
      },
      {
        path: 'series',
        component: LibraryPageComponent,
        title: 'Library - Series',
      },
      {
        path: 'issues',
        component: LibraryPageComponent,
        title: 'Library - Issues',
      },
    ],
  },
  {
    path: 'advanceLibrary',
    canActivate: [authGuard],
    children: [
      {
        path: '', // when hitting /library
        pathMatch: 'full',
        canActivate: [advanceLibraryRedirectGuard],
        component: AdvanceLibraryPageComponent,
      },
      {
        path: 'series',
        component: AdvanceLibraryPageComponent,
        title: 'Advance library - Series',
      },
      {
        path: 'issues',
        component: AdvanceLibraryPageComponent,
        title: 'Advance library - Issues',
      },
    ],
  },
  {
    path: 'search',
    component: SearchPageComponent,
    title: 'Search',
    canActivate: [authGuard],
  },
  {
    path: 'downloads',
    component: DownloadsPageComponent,
    title: 'Downloads',
    canActivate: [authGuard],
  },
  {
    path: 'requests',
    component: RequestsPageComponent,
    title: 'Requests',
    canActivate: [authGuard],
  },
  {
    path: 'settings',
    component: SettingsPageComponent,
    title: 'Settings',
    canActivate: [authGuard],
  },
  {
    path: 'users',
    component: UsersPageComponent,
    title: 'Users',
    canActivate: [authGuard],
  },
  {
    path: 'devices',
    component: DevicesPageComponent,
    title: 'Devices',
    canActivate: [authGuard],
  },
  {
    path: 'settings/logs',
    component: LogHistoryPageComponent,
    title: 'Logs',
    canActivate: [authGuard],
  },
  {
    path: 'settings/jobs',
    component: JobsPageComponent,
    title: 'Jobs',
    canActivate: [authGuard],
  },
  {
    path: 'settings/exceptions',
    component: ExceptionsPageComponent,
    title: 'Exceptions',
    canActivate: [authGuard],
  },
  {
    path: 'settings/job/:id/details',
    component: JobPageComponent,
    title: 'Jobs Details',
    canActivate: [authGuard],
  },
  {
    path: 'settings/exception/:id/details',
    component: ExceptionPageComponent,
    title: 'Exceptions Details',
    canActivate: [authGuard],
  },
  {
    path: 'comics/:id/details',
    component: ComicDatabaseDetailsComponent,
    title: 'Comic Details',
    canActivate: [authGuard],
    canDeactivate: [UnsavedChangesGuard],
  },
  {
    path: 'comics-search/:idGc/details',
    component: ComicSearchDetailsComponent,
    title: 'Comic Search Details',
    canActivate: [authGuard],
  },
  {
    path: 'comics/:id/read',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'standard',
        pathMatch: 'full',
      },
      {
        path: 'standard',
        component: ReaderPageComponent,
        title: 'Reader',
      },
      {
        path: 'incognito',
        component: ReaderPageComponent,
        title: 'Reader incognito',
      },
    ],
  },
  {
    path: 'series/:id/details',
    component: SeriesDetailsComponent,
    title: 'Details',
    canActivate: [authGuard],
    canDeactivate: [UnsavedChangesGuard],
  },
  {
    path: 'user',
    component: UserPageComponent,
    title: 'User',
    canActivate: [authGuard],
  },
  {
    path: 'user/:username',
    component: UserPageComponent,
    title: 'User',
    canActivate: [authGuard],
  },
];
