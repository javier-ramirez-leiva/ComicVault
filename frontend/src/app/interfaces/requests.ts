import { ComicsDatabase } from 'interfaces';

export interface ComicRequest {
  requestId: number;
  idGc: string;
  idGcIssue: string;
  title: string;
  link: string;
  image: string;
  category: string;
  year: string;
  size: string;
  users: string[];
  comments: string[];
  createdAt: Date;
}

export interface ComicRequestAndComic {
  comicRequest: ComicRequest;
  comic: ComicsDatabase | null;
}

export interface ComicRequestQuery {
  idGc: string;
  title: string;
  link: string;
  image: string;
  category: string;
  year: string;
  size: string;
  comment: string;
}
