import { APIRequestContext } from "@playwright/test";
import { APILogger } from "./logger";
import test from "@playwright/test";

export class RequestHandler {

    private request: APIRequestContext;
    private baseUrl: string | undefined;
    private defaultBaseUrl: string;
    private apiPath: string = '';
    private queryParams: object = {};
    private apiHeaders: Record<string, string> = {};
    private apiBody: object = {};
    private logger: APILogger;
    private defaultAuthToken: string;
    private clearAuthFlag: boolean;

    constructor(request: APIRequestContext, apiBaseUrl: string, logger: APILogger, authToken: string = '') {
        this.request = request;
        this.defaultBaseUrl = apiBaseUrl;
        this.logger = logger;
        this.defaultAuthToken = authToken;
    }

    url(url: string): RequestHandler {
        this.baseUrl = url;
        return this;
    };

    path(path: string): RequestHandler {
        this.apiPath = path;
        return this;
    };

    params(params: object): RequestHandler {
        this.queryParams = params;
        return this;
    };

    headers(headers: Record<string, string>): RequestHandler {
        this.apiHeaders = headers;
        return this;
    };

    body(body: object): RequestHandler {
        this.apiBody = body;
        return this;
    };

    clearAuth() {
        this.clearAuthFlag = true;
        return this;
    }

    async getRequest(statusCode: number): Promise<any> {
        let responseJSON: any;
        const url = this.getUrl();
        await test.step(`GET request to: ${url}`, async () => {
            this.logger.logRequest('GET', url, this.getHeaders());
            const response = await this.request.get(url, {
                headers: this.getHeaders(),
            });
            this.cleanUpFields();
            const actualStatus = response.status();
            responseJSON = await response.json();

            this.logger.logResponse(actualStatus, responseJSON);
            this.statusCodeValidator(actualStatus, statusCode, this.getRequest);
        });
        return responseJSON;
    }

    async postRequest(statusCode: number): Promise<any> {
        let responseJSON: any;
        const url = this.getUrl();
        await test.step(`POST request to: ${url}`, async () => {
            this.logger.logRequest('POST', url, this.getHeaders(), this.apiBody);
            const response = await this.request.post(url, {
                headers: this.getHeaders(),
                data: this.apiBody,
            });
            this.cleanUpFields();
            const actualStatus = response.status();
            responseJSON = await response.json();
            this.logger.logResponse(actualStatus, responseJSON);
            this.statusCodeValidator(actualStatus, statusCode, this.postRequest);
        });

        return responseJSON;
    }

    async putRequest(statusCode: number): Promise<any> {
        let responseJSON: any;
        const url = this.getUrl();
        await test.step(`PUT request to: ${url}`, async () => {
            this.logger.logRequest('PUT', url, this.getHeaders(), this.apiBody);
            const response = await this.request.put(url, {
                headers: this.getHeaders(),
                data: this.apiBody,
            });
            this.cleanUpFields();
            const actualStatus = response.status();
            responseJSON = await response.json();
            this.logger.logResponse(actualStatus, responseJSON);
            this.statusCodeValidator(actualStatus, statusCode, this.putRequest);
        });

        return responseJSON;
    }

    async deleteRequest(statusCode: number): Promise<any> {
        const url = this.getUrl();
        await test.step(`DELETE request to: ${url}`, async () => {
            this.logger.logRequest('DELETE', url, this.getHeaders());
            const response = await this.request.delete(url, {
                headers: this.getHeaders(),
            });
            this.cleanUpFields();
            const actualStatus = response.status();
            this.logger.logResponse(actualStatus);
            this.statusCodeValidator(actualStatus, statusCode, this.deleteRequest);
        });
    };

    private getUrl(): string {
        const url = new URL(`${this.baseUrl ?? this.defaultBaseUrl}${this.apiPath}`);
        for (const [key, value] of Object.entries(this.queryParams)) {
            if (Array.isArray(value)) {
                value.forEach((v) => url.searchParams.append(key, v));
            } else {
                url.searchParams.append(key, value.toString());
            }
        }
        return url.toString();
    }

    private statusCodeValidator(actualStatus: number, expectedStatus: number, callingMethod: Function): void {
        if (actualStatus !== expectedStatus) {
            const logs = this.logger.getRecentLogs();
            const error = new Error(`Expected status ${expectedStatus}, but got ${actualStatus}\n\nRecent API Activity: \n${logs}`);
            Error.captureStackTrace(error, callingMethod);
            throw error;
        }
    }

    private getHeaders() {
        if (!this.clearAuthFlag) {
            this.apiHeaders['Authorization'] = this.apiHeaders['Authorization'] || this.defaultAuthToken;
        }
        return this.apiHeaders;
    }

    private cleanUpFields(): void {
        this.apiPath = '';
        this.queryParams = {};
        this.apiHeaders = {};
        this.apiBody = {};
        this.baseUrl = undefined;
        this.clearAuthFlag = false;
    }
}