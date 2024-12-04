import { TestBed } from '@automock/jest';
import { DatapointController } from './datapoint.controller';
import { DatapointService } from './datapoint.service';
import { Datapoint } from './entities/datapoint.entity';
import { CreateDatapointDto } from './dto/create-datapoint.dto';
import { UpdateDatapointDto } from './dto/update-datapoint.dto';
import { randomUUID } from 'crypto';

describe(DatapointController.name, () => {
  let controller: DatapointController;
  let service: jest.Mocked<DatapointService>;

  beforeEach(() => {
    const { unit, unitRef } = TestBed.create(DatapointController).compile();
    controller = unit;
    service = unitRef.get(DatapointService);
  });

  describe('create', () => {
    it('should call the service with the dto and return the created datapoint', async () => {
      const expected: Datapoint = { id: randomUUID() } as any; // @todo factory
      const dto: CreateDatapointDto = {} as any; // @todo factory
      service.create.mockResolvedValue(expected);

      const actual = await controller.create(dto);

      expect(actual).toEqual(expected);
      expect(service.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('list datapoint returning from the service', async () => {
      const expected: Datapoint[] = [{ id: randomUUID() } as any]; // @todo factory
      service.findAll.mockResolvedValue(expected);

      const actual = await controller.findAll();

      expect(actual).toEqual(expected);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should call the service with the id and return the existing datapoint', async () => {
      const expected: Datapoint = { id: randomUUID() } as any; // @todo factory
      const id = expected.id;
      service.findOne.mockResolvedValue(expected);

      const actual = await controller.findOne(id);

      expect(actual).toEqual(expected);
      expect(service.findOne).toHaveBeenCalledWith(id);
    });
  });

  describe('update', () => {
    it('should call the service with the id and the dto and return the updated datapoint', async () => {
      const expected: Datapoint = { id: randomUUID() } as any; // @todo factory
      const id = expected.id;
      const dto: UpdateDatapointDto = {} as any; // @todo factory
      service.update.mockResolvedValue(expected);

      const actual = await controller.update(id, dto);

      expect(actual).toEqual(expected);
      expect(service.update).toHaveBeenCalledWith(id, dto);
    });
  });

  describe('remove', () => {
    it('should call the service with the id and return the removed datapoint', async () => {
      const expected: Datapoint = { id: randomUUID() } as any; // @todo factory
      const id = expected.id;
      service.remove.mockResolvedValue(expected);

      const actual = await controller.remove(id);

      expect(actual).toEqual(expected);
      expect(service.remove).toHaveBeenCalledWith(id);
    });
  });
});
