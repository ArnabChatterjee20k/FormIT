import {
  Client,
  TablesDB,
  ID,
  type Models,
  Permission,
  Role,
} from 'node-appwrite'
import type {
  Forms,
  FormFields,
  FormSubmissions,
  Templates,
  Polls,
} from './appwrite.types'

const client = new Client()
  .setEndpoint('https://stage.cloud.appwrite.io/v1')
  .setProject('68f1c197002be971894c')
  .setKey(process.env.APPWRITE_API_KEY)

const tablesDB = new TablesDB(client)

export const db = {
  forms: {
    create: (
      data: Omit<Forms, keyof Models.Row>,
      options?: { rowId?: string; permissions?: string[] },
    ) =>
      tablesDB.createRow<Forms>({
        databaseId: 'imagine-project-db',
        tableId: 'forms',
        rowId: options?.rowId ?? ID.unique(),
        data,
        permissions: [
          Permission.write(Role.user(data.createdBy)),
          Permission.read(Role.user(data.createdBy)),
          Permission.update(Role.user(data.createdBy)),
          Permission.delete(Role.user(data.createdBy)),
        ],
      }),
    get: (id: string) =>
      tablesDB.getRow<Forms>({
        databaseId: 'imagine-project-db',
        tableId: 'forms',
        rowId: id,
      }),
    update: (
      id: string,
      data: Partial<Omit<Forms, keyof Models.Row>>,
      options?: { permissions?: string[] },
    ) =>
      tablesDB.updateRow<Forms>({
        databaseId: 'imagine-project-db',
        tableId: 'forms',
        rowId: id,
        data,
        ...(options?.permissions ? { permissions: options.permissions } : {}),
      }),
    delete: (id: string) =>
      tablesDB.deleteRow({
        databaseId: 'imagine-project-db',
        tableId: 'forms',
        rowId: id,
      }),
    list: (queries?: string[]) =>
      tablesDB.listRows<Forms>({
        databaseId: 'imagine-project-db',
        tableId: 'forms',
        queries,
      }),
  },
  formFields: {
    create: (
      data: Omit<FormFields, keyof Models.Row>,
      options?: { rowId?: string; permissions?: string[] },
    ) =>
      tablesDB.createRow<FormFields>({
        databaseId: 'imagine-project-db',
        tableId: 'formFields',
        rowId: options?.rowId ?? ID.unique(),
        data,
        permissions: [
          Permission.write(Role.user(data.createdBy)),
          Permission.read(Role.user(data.createdBy)),
          Permission.update(Role.user(data.createdBy)),
          Permission.delete(Role.user(data.createdBy)),
        ],
      }),
    get: (id: string) =>
      tablesDB.getRow<FormFields>({
        databaseId: 'imagine-project-db',
        tableId: 'formFields',
        rowId: id,
      }),
    update: (
      id: string,
      data: Partial<Omit<FormFields, keyof Models.Row>>,
      options?: { permissions?: string[] },
    ) =>
      tablesDB.updateRow<FormFields>({
        databaseId: 'imagine-project-db',
        tableId: 'formFields',
        rowId: id,
        data,
        ...(options?.permissions ? { permissions: options.permissions } : {}),
      }),
    delete: (id: string) =>
      tablesDB.deleteRow({
        databaseId: 'imagine-project-db',
        tableId: 'formFields',
        rowId: id,
      }),
    list: (queries?: string[]) =>
      tablesDB.listRows<FormFields>({
        databaseId: 'imagine-project-db',
        tableId: 'formFields',
        queries,
      }),
  },
  formSubmissions: {
    create: (
      data: Omit<FormSubmissions, keyof Models.Row>,
      options?: { rowId?: string; permissions?: string[] },
    ) =>
      tablesDB.createRow<FormSubmissions>({
        databaseId: 'imagine-project-db',
        tableId: 'formSubmissions',
        rowId: options?.rowId ?? ID.unique(),
        data,
        permissions: [
          Permission.write(Role.user(data.createdBy)),
          Permission.read(Role.user(data.createdBy)),
          Permission.update(Role.user(data.createdBy)),
          Permission.delete(Role.user(data.createdBy)),
        ],
      }),
    get: (id: string) =>
      tablesDB.getRow<FormSubmissions>({
        databaseId: 'imagine-project-db',
        tableId: 'formSubmissions',
        rowId: id,
      }),
    update: (
      id: string,
      data: Partial<Omit<FormSubmissions, keyof Models.Row>>,
      options?: { permissions?: string[] },
    ) =>
      tablesDB.updateRow<FormSubmissions>({
        databaseId: 'imagine-project-db',
        tableId: 'formSubmissions',
        rowId: id,
        data,
        ...(options?.permissions ? { permissions: options.permissions } : {}),
      }),
    delete: (id: string) =>
      tablesDB.deleteRow({
        databaseId: 'imagine-project-db',
        tableId: 'formSubmissions',
        rowId: id,
      }),
    list: (queries?: string[]) =>
      tablesDB.listRows<FormSubmissions>({
        databaseId: 'imagine-project-db',
        tableId: 'formSubmissions',
        queries,
      }),
  },
  templates: {
    create: (
      data: Omit<Templates, keyof Models.Row>,
      options?: { rowId?: string; permissions?: string[] },
    ) =>
      tablesDB.createRow<Templates>({
        databaseId: 'imagine-project-db',
        tableId: 'templates',
        rowId: options?.rowId ?? ID.unique(),
        data,
        permissions: [
          Permission.write(Role.user(data.createdBy)),
          Permission.read(Role.user(data.createdBy)),
          Permission.update(Role.user(data.createdBy)),
          Permission.delete(Role.user(data.createdBy)),
        ],
      }),
    get: (id: string) =>
      tablesDB.getRow<Templates>({
        databaseId: 'imagine-project-db',
        tableId: 'templates',
        rowId: id,
      }),
    update: (
      id: string,
      data: Partial<Omit<Templates, keyof Models.Row>>,
      options?: { permissions?: string[] },
    ) =>
      tablesDB.updateRow<Templates>({
        databaseId: 'imagine-project-db',
        tableId: 'templates',
        rowId: id,
        data,
        ...(options?.permissions ? { permissions: options.permissions } : {}),
      }),
    delete: (id: string) =>
      tablesDB.deleteRow({
        databaseId: 'imagine-project-db',
        tableId: 'templates',
        rowId: id,
      }),
    list: (queries?: string[]) =>
      tablesDB.listRows<Templates>({
        databaseId: 'imagine-project-db',
        tableId: 'templates',
        queries,
      }),
  },
  polls: {
    create: (
      data: Omit<Polls, keyof Models.Row>,
      options?: { rowId?: string; permissions?: string[] },
    ) =>
      tablesDB.createRow<Polls>({
        databaseId: 'imagine-project-db',
        tableId: 'polls',
        rowId: options?.rowId ?? ID.unique(),
        data,
        permissions: [
          Permission.write(Role.user(data.createdBy)),
          Permission.read(Role.user(data.createdBy)),
          Permission.update(Role.user(data.createdBy)),
          Permission.delete(Role.user(data.createdBy)),
        ],
      }),
    get: (id: string) =>
      tablesDB.getRow<Polls>({
        databaseId: 'imagine-project-db',
        tableId: 'polls',
        rowId: id,
      }),
    update: (
      id: string,
      data: Partial<Omit<Polls, keyof Models.Row>>,
      options?: { permissions?: string[] },
    ) =>
      tablesDB.updateRow<Polls>({
        databaseId: 'imagine-project-db',
        tableId: 'polls',
        rowId: id,
        data,
        ...(options?.permissions ? { permissions: options.permissions } : {}),
      }),
    delete: (id: string) =>
      tablesDB.deleteRow({
        databaseId: 'imagine-project-db',
        tableId: 'polls',
        rowId: id,
      }),
    list: (queries?: string[]) =>
      tablesDB.listRows<Polls>({
        databaseId: 'imagine-project-db',
        tableId: 'polls',
        queries,
      }),
  },
}
