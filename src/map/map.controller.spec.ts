import { TestBed } from '@automock/jest';
import { MapController } from './map.controller';
import { MapService } from './map.service';
import { Map } from './schemas/map.schema';
import { CreateMapDto } from './dto/create-map.dto';
import { UpdateMapDto } from './dto/update-map.dto';
import { randomUUID } from 'crypto';

describe(MapController.name, () => {
  let controller: MapController;
  let service: jest.Mocked<MapService>;

  beforeEach(() => {
    const { unit, unitRef } = TestBed.create(MapController).compile();
    controller = unit;
    service = unitRef.get(MapService);
  });

  describe('create', () => {
    it('should call the service with the dto and return the created map', async () => {
      const expected: Map = {
        id: randomUUID(),
        datetime: new Date(),
        submercado: 'submercado',
        valor: 0,
        measuringUnit: 'unit',
        map_name: 'map',
        ree: 'ree',
        modelo: 'modelo',
        grupo: 'grupo',
        rodada: 'rodada',
        viez: 'viez',
        ano_merge: 'ano',
        analise_agrupamento: 'analise',
        // add other required fields here
      } as any; // @todo factory
      const dto: CreateMapDto = {} as any; // @todo factory
      service.create.mockResolvedValue(expected);

      const actual = await controller.create(dto);

      expect(actual).toEqual(expected);
      expect(service.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('list map returning from the service', async () => {
      const expected: Map[] = [{ id: randomUUID() } as any]; // @todo factory
      service.findAll.mockResolvedValue(expected);

      const actual = await controller.findAll();

      expect(actual).toEqual(expected);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should call the service with the id and return the existing map', async () => {
      const expected: Map = { id: randomUUID() } as any; // @todo factory
      const id = expected.id;
      service.findOne.mockResolvedValue(expected as any);

      const actual = await controller.findOne(id);

      expect(actual).toEqual(expected);
      expect(service.findOne).toHaveBeenCalledWith(id);
    });
  });

  describe('update', () => {
    it('should call the service with the id and the dto and return the updated map', async () => {
      const expected: Map = { id: randomUUID() } as any; // @todo factory
      const id = expected.id;
      const dto: UpdateMapDto = {} as any; // @todo factory
      service.update.mockResolvedValue(expected as any);

      const actual = await controller.update(id, dto);

      expect(actual).toEqual(expected);
      expect(service.update).toHaveBeenCalledWith(id, dto);
    });
  });

  describe('remove', () => {
    it('should call the service with the id and return the removed map', async () => {
      const expected: Map = { id: randomUUID() } as any; // @todo factory
      const id = expected.id;
      service.remove.mockResolvedValue(expected as any);

      const actual = await controller.remove(id);

      expect(actual).toEqual(expected);
      expect(service.remove).toHaveBeenCalledWith(id);
    });
  });
});
