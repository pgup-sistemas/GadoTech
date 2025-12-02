
import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const dbSchema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'animals',
      columns: [
        { name: 'earring_number', type: 'string', isIndexed: true },
        { name: 'name', type: 'string', isOptional: true },
        { name: 'breed', type: 'string' },
        { name: 'sex', type: 'string' },
        { name: 'birth_date', type: 'string' },
        { name: 'status', type: 'string' },
        { name: 'last_weight', type: 'number', isOptional: true },
        { name: 'last_weight_date', type: 'string', isOptional: true },
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'photo_url', type: 'string', isOptional: true },
        { name: 'user_id', type: 'string', isIndexed: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
        { name: 'synced_at', type: 'number', isOptional: true },
      ],
    }),
    tableSchema({
      name: 'health_records',
      columns: [
        { name: 'animal_id', type: 'string', isIndexed: true },
        { name: 'type', type: 'string' },
        { name: 'product_name', type: 'string' },
        { name: 'date_applied', type: 'string' },
        { name: 'next_dose_date', type: 'string', isOptional: true },
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'is_reminder_sent', type: 'boolean' },
        { name: 'user_id', type: 'string', isIndexed: true },
        { name: 'created_at', type: 'number' },
        { name: 'synced_at', type: 'number', isOptional: true },
      ],
    }),
    tableSchema({
      name: 'weight_records',
      columns: [
        { name: 'animal_id', type: 'string', isIndexed: true },
        { name: 'weight', type: 'number' },
        { name: 'date_measured', type: 'string' },
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'user_id', type: 'string', isIndexed: true },
        { name: 'created_at', type: 'number' },
        { name: 'synced_at', type: 'number', isOptional: true },
      ],
    }),
    tableSchema({
      name: 'users',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'email', type: 'string', isIndexed: true },
        { name: 'role', type: 'string' }, // 'owner' | 'manager' | 'worker'
        { name: 'permissions', type: 'string' }, // JSON string
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
  ],
});
