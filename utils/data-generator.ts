import { str } from 'ajv';
import articleRequestPayload from '../request-objects/POST-article.json';
import { ar, faker } from '@faker-js/faker';

export function getNewRandomArticle(){
    const articleRequest = structuredClone(articleRequestPayload);
    articleRequest.article.title = faker.lorem.sentence(5);
    articleRequest.article.description = faker.lorem.sentence(3);
    articleRequest.article.body = faker.lorem.paragraph(8);
    return articleRequest;
}