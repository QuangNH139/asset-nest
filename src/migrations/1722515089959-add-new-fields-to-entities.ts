import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddNewFieldsToEntities1722515089959 implements MigrationInterface {
    name = 'AddNewFieldsToEntities1722515089959'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Helper function to add a column if it doesn't exist
        const addColumnIfNotExists = async (table: string, column: TableColumn) => {
            const tableColumns = await queryRunner.getTable(table);
            const columnExists = tableColumns?.findColumnByName(column.name);
            if (!columnExists) {
                await queryRunner.addColumn(table, column);
                console.log(`Added column ${column.name} to table ${table}`);
            } else {
                console.log(`Column ${column.name} already exists in table ${table}`);
            }
        };
        
        // Adding new fields to Asset table
        const assetColumns = [
            new TableColumn({ name: 'manufacturer', type: 'varchar', length: '100', isNullable: true }),
            new TableColumn({ name: 'model', type: 'varchar', length: '100', isNullable: true }),
            new TableColumn({ name: 'category', type: 'varchar', length: '50', isNullable: true }),
            new TableColumn({ name: 'warrantyExpiryDate', type: 'datetime', isNullable: true }),
            new TableColumn({ name: 'rfidTag', type: 'varchar', length: '100', isNullable: true }),
            new TableColumn({ name: 'createdAt', type: 'datetime', precision: 6, default: 'CURRENT_TIMESTAMP(6)', isNullable: false }),
            new TableColumn({ name: 'updatedAt', type: 'datetime', precision: 6, default: 'CURRENT_TIMESTAMP(6)', onUpdate: 'CURRENT_TIMESTAMP(6)', isNullable: false }),
            new TableColumn({ name: 'createdBy', type: 'varchar', length: '100', isNullable: true }),
            new TableColumn({ name: 'updatedBy', type: 'varchar', length: '100', isNullable: true }),
        ];
        
        for (const column of assetColumns) {
            await addColumnIfNotExists('asset', column);
        }

        // Adding new fields to Location table
        const locationColumns = [
            new TableColumn({ name: 'address', type: 'varchar', length: '255', isNullable: true }),
            new TableColumn({ name: 'contactPerson', type: 'varchar', length: '255', isNullable: true }),
            new TableColumn({ name: 'contactPhone', type: 'varchar', length: '255', isNullable: true }),
            new TableColumn({ name: 'contactEmail', type: 'varchar', length: '255', isNullable: true }),
            new TableColumn({ name: 'capacity', type: 'int', isNullable: true }),
            new TableColumn({ name: 'isActive', type: 'tinyint', default: '1', isNullable: false }),
            new TableColumn({ name: 'createdAt', type: 'datetime', precision: 6, default: 'CURRENT_TIMESTAMP(6)', isNullable: false }),
            new TableColumn({ name: 'updatedAt', type: 'datetime', precision: 6, default: 'CURRENT_TIMESTAMP(6)', onUpdate: 'CURRENT_TIMESTAMP(6)', isNullable: false }),
            new TableColumn({ name: 'createdBy', type: 'varchar', length: '100', isNullable: true }),
            new TableColumn({ name: 'updatedBy', type: 'varchar', length: '100', isNullable: true }),
        ];
        
        for (const column of locationColumns) {
            await addColumnIfNotExists('location', column);
        }

        // Adding new fields to RfidGateway table
        const rfidGatewayColumns = [
            new TableColumn({ name: 'ipAddress', type: 'varchar', length: '100', isNullable: true }),
            new TableColumn({ name: 'macAddress', type: 'varchar', length: '100', isNullable: true }),
            new TableColumn({ name: 'portNumber', type: 'int', isNullable: true }),
            new TableColumn({ name: 'model', type: 'varchar', length: '100', isNullable: true }),
            new TableColumn({ name: 'firmware', type: 'varchar', length: '100', isNullable: true }),
            new TableColumn({ name: 'lastPing', type: 'datetime', isNullable: true }),
            new TableColumn({ name: 'connectionStatus', type: 'varchar', length: '255', default: "'unknown'", isNullable: false }),
            new TableColumn({ name: 'createdAt', type: 'datetime', precision: 6, default: 'CURRENT_TIMESTAMP(6)', isNullable: false }),
            new TableColumn({ name: 'updatedAt', type: 'datetime', precision: 6, default: 'CURRENT_TIMESTAMP(6)', onUpdate: 'CURRENT_TIMESTAMP(6)', isNullable: false }),
            new TableColumn({ name: 'createdBy', type: 'varchar', length: '100', isNullable: true }),
            new TableColumn({ name: 'updatedBy', type: 'varchar', length: '100', isNullable: true }),
        ];
        
        for (const column of rfidGatewayColumns) {
            await addColumnIfNotExists('rfid_gateway', column);
        }

        // Adding new fields to AssetMovement table
        const assetMovementColumns = [
            new TableColumn({ name: 'scheduledDate', type: 'datetime', isNullable: true }),
            new TableColumn({ name: 'completedDate', type: 'datetime', isNullable: true }),
            new TableColumn({ name: 'status', type: 'varchar', length: '255', default: "'completed'", isNullable: false }),
            new TableColumn({ name: 'reason', type: 'varchar', length: '255', isNullable: true }),
            new TableColumn({ name: 'authorizedBy', type: 'varchar', length: '255', isNullable: true }),
            new TableColumn({ name: 'transportMethod', type: 'varchar', length: '255', isNullable: true }),
            new TableColumn({ name: 'trackingNumber', type: 'varchar', length: '255', isNullable: true }),
            new TableColumn({ name: 'rfidReadingId', type: 'varchar', length: '255', isNullable: true }),
            new TableColumn({ name: 'updatedAt', type: 'datetime', precision: 6, default: 'CURRENT_TIMESTAMP(6)', onUpdate: 'CURRENT_TIMESTAMP(6)', isNullable: false }),
        ];
        
        for (const column of assetMovementColumns) {
            await addColumnIfNotExists('asset_movement', column);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Helper function to drop a column if it exists
        const dropColumnIfExists = async (table: string, columnName: string) => {
            const tableColumns = await queryRunner.getTable(table);
            const columnExists = tableColumns?.findColumnByName(columnName);
            if (columnExists) {
                await queryRunner.dropColumn(table, columnName);
                console.log(`Dropped column ${columnName} from table ${table}`);
            } else {
                console.log(`Column ${columnName} does not exist in table ${table}`);
            }
        };
        
        // Removing added fields from AssetMovement table
        const assetMovementColumns = [
            'updatedAt', 'rfidReadingId', 'trackingNumber', 'transportMethod',
            'authorizedBy', 'reason', 'status', 'completedDate', 'scheduledDate'
        ];
        
        for (const columnName of assetMovementColumns) {
            await dropColumnIfExists('asset_movement', columnName);
        }

        // Removing added fields from RfidGateway table
        const rfidGatewayColumns = [
            'updatedBy', 'createdBy', 'updatedAt', 'createdAt', 'connectionStatus',
            'lastPing', 'firmware', 'model', 'portNumber', 'macAddress', 'ipAddress'
        ];
        
        for (const columnName of rfidGatewayColumns) {
            await dropColumnIfExists('rfid_gateway', columnName);
        }

        // Removing added fields from Location table
        const locationColumns = [
            'updatedBy', 'createdBy', 'updatedAt', 'createdAt', 'isActive',
            'capacity', 'contactEmail', 'contactPhone', 'contactPerson', 'address'
        ];
        
        for (const columnName of locationColumns) {
            await dropColumnIfExists('location', columnName);
        }

        // Removing added fields from Asset table
        const assetColumns = [
            'updatedBy', 'createdBy', 'updatedAt', 'createdAt', 'rfidTag',
            'warrantyExpiryDate', 'category', 'model', 'manufacturer'
        ];
        
        for (const columnName of assetColumns) {
            await dropColumnIfExists('asset', columnName);
        }
    }
}
