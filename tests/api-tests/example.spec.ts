import { test} from '@playwright/test';
import { expect } from '../../utils/custom-expect';


let authToken: string;

test.beforeAll('Run before each test', async ({ request }) => {
  const tokenResponse = await request.post("https://conduit-api.bondaracademy.com/api/users/login", {
    data: { "user": { "email": "kz@test.com", "password": "tktest" } }
  })
  const tokenResponseJSON = await tokenResponse.json();
  authToken = 'Token ' + tokenResponseJSON.user.token;
});

test('Get test tags', async ({ request }) => {
  const tagsResponse = await request.get("https://conduit-api.bondaracademy.com/api/tags", {
    headers: {
      Authorization: authToken
    }
  });
  const tagsResponseJSON = await tagsResponse.json();
  expect(tagsResponse.status()).toBe(200);
  expect(tagsResponseJSON.tags[0]).shouldEqual("Test");
  expect(tagsResponseJSON.tags.length).shouldBeLessThanOrEqual(10);
});

test("Get all articles", async ({ request }) => {
  const articlesResponse = await request.get("https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0", {
    headers: {
      Authorization: authToken
    }
  });
  const articlesResponseJSON = await articlesResponse.json();
  expect(articlesResponseJSON.articles.length).shouldBeLessThanOrEqual(10);
  expect(articlesResponseJSON.articlesCount).shouldEqual(10);
  expect(articlesResponse.status()).toBe(200);
});

test('Create and delete new article', async ({ request }) => {
  const newArticleResponse = await request.post("https://conduit-api.bondaracademy.com/api/articles", {
    data: {
      article: {
        title: "New Article",
        description: "This is a new article",
        body: "This is the body of the new article",
        tagList: ["test", "article"]
      }
    },
    headers: {
      Authorization: authToken
    }
  });
  const newArticleResponseJSON = await newArticleResponse.json();
  expect(newArticleResponseJSON.article.title).shouldEqual("New Article");
  expect(newArticleResponse.status()).shouldEqual(201);
  const slugId = newArticleResponseJSON.article.slug;

  const articlesResponse = await request.get("https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0", {
    headers: {
      Authorization: authToken
    }
  });
  const articlesResponseJSON = await articlesResponse.json();
  expect(articlesResponse.status()).shouldEqual(200);
  expect(articlesResponseJSON.articles[0].title).shouldEqual("New Article");

  const deleteArticleResponse = await request.delete(`https://conduit-api.bondaracademy.com/api/articles/${slugId}`, {
    headers: {
      Authorization: authToken
    }
  });
  expect(deleteArticleResponse.status()).shouldEqual(204);
});

test('Create, update and delete new article', async ({ request }) => {
  const newArticleResponse = await request.post("https://conduit-api.bondaracademy.com/api/articles", {
    data: {
      article: {
        title: "Test New Article",
        description: "This is a new article",
        body: "This is the body of the new article",
        tagList: ["test", "article"]
      }
    },
    headers: {
      Authorization: authToken
    }
  });
  const newArticleResponseJSON = await newArticleResponse.json();
  expect(newArticleResponseJSON.article.title).shouldEqual("Test New Article");
  expect(newArticleResponse.status()).shouldEqual(201);
  const slugId = newArticleResponseJSON.article.slug;

  const updatedArticleResponse = await request.put(`https://conduit-api.bondaracademy.com/api/articles/${slugId}`, {
    data: {
      article: {
        title: "Modified New Article",
        description: "This is a new article",
        body: "This is the body of the new article",
        tagList: ["test", "article"]
      }
    },
    headers: {
      Authorization: authToken
    }
  });
  const updatedArticleResponseJSON = await updatedArticleResponse.json();
  expect(updatedArticleResponse.status()).shouldEqual(200);
  const updatedSlugId = updatedArticleResponseJSON.article.slug;

  const articlesResponse = await request.get("https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0", {
    headers: {
      Authorization: authToken
    }
  });
  const articlesResponseJSON = await articlesResponse.json();
  expect(articlesResponse.status()).shouldEqual(200);
  expect(articlesResponseJSON.articles[0].title).shouldEqual("Modified New Article");

  const deleteArticleResponse = await request.delete(`https://conduit-api.bondaracademy.com/api/articles/${updatedSlugId}`, {
    headers: {
      Authorization: authToken
    }
  });
  expect(deleteArticleResponse.status()).shouldEqual(204);
});





