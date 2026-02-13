import { test } from '../../utils/fixtures';
import { expect } from '../../utils/custom-expect';
import articleRequestPayload from '../../request-objects/POST-article.json';
import { faker } from '@faker-js/faker';
import { getNewRandomArticle } from '../../utils/data-generator';


test('Get articles', async ({ api }) => {
    const response = await api
        .path('/articles')
        .params({ limit: 10, offset: 0 })
        .clearAuth()
        .getRequest(200);
    await expect(response).shouldMatchSchema('articles', 'GET_articles');
    expect(response.articles.length).shouldBeLessThanOrEqual(10);
    expect(response.articlesCount).shouldEqual(10);
});

test('Get test tags', async ({ api }) => {
    const response = await api
        .path('/tags')
        .getRequest(200);
    await expect(response).shouldMatchSchema('tags', 'GET_tags');
    expect(response.tags[0]).shouldEqual("Test");
    expect(response.tags.length).shouldBeLessThanOrEqual(10);
});

test('Create and delete new article', async ({ api }) => {
    // const articleRequest = JSON.parse(JSON.stringify(articleRequestPayload)); // parallel execution issue workaround
    // articleRequest.article.title = "This is a test article";
    const articleRequest = getNewRandomArticle();
    const createArticleResponse = await api
        .path('/articles')
        .body(articleRequest)
        .postRequest(201);
    await expect(createArticleResponse).shouldMatchSchema('articles', 'POST_articles');
    expect(createArticleResponse.article.title).shouldEqual(articleRequest.article.title);
    const slugId = createArticleResponse.article.slug;

    const articlesResponse = await api
        .path('/articles')
        .params({ limit: 10, offset: 0 })
        .getRequest(200);
    await expect(articlesResponse).shouldMatchSchema('articles', 'GET_articles');
    expect(articlesResponse.articles[0].title).shouldEqual(articleRequest.article.title);

    await api
        .path(`/articles/${slugId}`)
        .deleteRequest(204);

    const articlesResponseTwo = await api
        .path('/articles')
        .params({ limit: 10, offset: 0 })
        .getRequest(200);
    expect(articlesResponseTwo.articles[0].title).not.shouldEqual(articleRequest.article.title);
});


test('Create, update and delete new article', async ({ api }) => {
    const articleTitle = faker.lorem.sentence(5);
    const articleRequest = JSON.parse(JSON.stringify(articleRequestPayload)); // parallel execution issue workaround
    articleRequest.article.title = articleTitle;
    const createArticleResponse = await api
        .path('/articles')
        .body(articleRequest)
        .postRequest(201);
    await expect(createArticleResponse).shouldMatchSchema('articles', 'POST_articles');
    expect(createArticleResponse.article.title).shouldEqual(articleTitle);
    const slugId = createArticleResponse.article.slug;

    const articleUpdatedTitle = faker.lorem.sentence(5);
    articleRequest.article.title = articleUpdatedTitle;
    const updateArticleResponse = await api
        .path(`/articles/${slugId}`)
        .body(articleRequest)
        .putRequest(200);
    await expect(updateArticleResponse).shouldMatchSchema('articles', 'PUT_articles');
    expect(updateArticleResponse.article.title).shouldEqual(articleUpdatedTitle);
    const updatedSlugId = updateArticleResponse.article.slug;

    const articlesResponse = await api
        .path('/articles')
        .params({ limit: 10, offset: 0 })
        .getRequest(200);
    await expect(articlesResponse).shouldMatchSchema('articles', 'GET_articles');
    expect(articlesResponse.articles[0].title).shouldEqual(articleUpdatedTitle);

    await api
        .path(`/articles/${updatedSlugId}`)
        .deleteRequest(204);

    const articlesResponseTwo = await api
        .path('/articles')
        .params({ limit: 10, offset: 0 })
        .getRequest(200);
    expect(articlesResponseTwo.articles[0].title).not.shouldEqual(articleUpdatedTitle);
});

