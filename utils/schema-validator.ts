import fs from "fs/promises";
import path from "path";
import Ajv from "ajv";
import addFormats from "ajv-formats"
import { createSchema } from 'genson-js';

const SCHEMA_BASE_PATH = 'response-schemas';

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

export async function validateSchema(dirName: string, fileName: string, responseBody: object, createSchemaFlag: boolean = false): Promise<void> {
    const schemaPath = path.join(SCHEMA_BASE_PATH, dirName, `${fileName}_schema.json`);

    if (createSchemaFlag) await generateNewSchema(responseBody, schemaPath);
    
    const schema = await loadSchema(schemaPath);
    const validate = ajv.compile(schema);

    const valid = validate(responseBody)
    if (!valid) {
        throw new Error(`Schema validation failed for ${fileName}_schema.json:\n` +
            `${JSON.stringify(validate.errors, null, 4)}\n\n` +
            `Actual response body:\n` +
            `${JSON.stringify(responseBody, null, 4)}`);
    }
}

async function loadSchema(schemaPath: string): Promise<any> {
    try {
        const schemaContent = await fs.readFile(schemaPath, 'utf-8');
        return JSON.parse(schemaContent);
    } catch (error) {
        throw new Error(`Failed to read the schema file: ${error.message}`);
    }
}

async function generateNewSchema(responseBody: object, schemaPath: string): Promise<void> {
    try {
        const generatedSchema = createSchema(responseBody);
        await fs.mkdir(path.dirname(schemaPath), { recursive: true });
        await fs.writeFile(schemaPath, JSON.stringify(generatedSchema, null, 4), 'utf-8');
    } catch (error) {
        throw new Error(`Failed to create schema file: ${error.message}`);
    }
}
