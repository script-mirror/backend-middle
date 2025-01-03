import { TestBed } from '@automock/jest';
import { MapService } from './map.service';
import { Map } from './schemas/map.schema';
import { randomUUID } from 'crypto';
import { CreateMapDto } from './dto/create-map.dto';
import { NotFoundException } from '@nestjs/common';
import { UpdateMapDto } from './dto/update-map.dto';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';

describe(MapService.name, () => {
  let service: MapService;
  let repository: jest.Mocked<Repository<Map>>;

  beforeEach(() => {
    const { unit, unitRef } = TestBed.create(MapService).compile();
    service = unit;
    repository = unitRef.get(getRepositoryToken(Map) as string);
  });

  describe('create', () => {
    it('should call the repository with the dto and return the created map', async () => {
      const expected: Map = { id: randomUUID() } as any; // @todo factory
      const dto: CreateMapDto = {} as any; // @todo factory
      repository.save.mockResolvedValue(expected);

      const actual = await service.create(dto);

      expect(actual).toEqual(expected);
      expect(repository.save).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('list map returning from the repository', async () => {
      const expected: Map[] = [{ id: randomUUID() } as any]; // @todo factory
      repository.find.mockResolvedValue(expected);

      const actual = await service.findAll();

      expect(actual).toEqual(expected);
      expect(repository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should call the repository with the id and return the existing map if it exists', async () => {
      const expected: Map = { id: randomUUID() } as any; // @todo factory
      const id = expected.id;
      repository.findOneBy.mockResolvedValue(expected);

      const actual = await service.findOne(id);

      expect(actual).toEqual(expected);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id });
    });

    it("should call the repository with the id and throw a not found exception if it does'nt exist", () => {
      repository.findOneBy.mockResolvedValue(undefined);

      expect(service.findOne(randomUUID())).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should call the repository with the id and the dto and return the updated map if it exists', async () => {
      const expected: Map = { id: randomUUID() } as any; // @todo factory
      const id = expected.id;
      const dto: UpdateMapDto = {} as any; // @todo factory
      repository.findOneBy.mockResolvedValue(expected);
      repository.update.mockResolvedValue({ affected: 1 } as any);

      const actual = await service.update(id, dto);

      expect(actual).toEqual(expected);
      expect(repository.update).toHaveBeenCalledWith(id, dto);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id });
    });

    it("should call the repository with the id and dto and throw a not found exception if it does'nt exist", () => {
      const dto: UpdateMapDto = {} as any; // @todo factory
      repository.update.mockResolvedValue({ affected: 0 } as any);

      expect(service.update(randomUUID(), dto)).rejects.toThrow(
        NotFoundException,
      );
      expect(repository.findOneBy).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should call the repository with the id and return the removed map if it existed', async () => {
      const expected: Map = { id: randomUUID() } as any; // @todo factory
      const id = expected.id;
      repository.findOneBy.mockResolvedValue(expected);
      repository.remove.mockResolvedValue(expected);

      const actual = await service.remove(id);

      expect(actual).toEqual(expected);
      expect(repository.delete).toHaveBeenCalledWith(id);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id });
    });

    it("should call the repository with the id and throw a not found exception if it does'nt exist", () => {
      const id = randomUUID();
      repository.findOneBy.mockResolvedValue(undefined);

      expect(service.remove(id)).rejects.toThrow(NotFoundException);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id });
      expect(repository.delete).not.toHaveBeenCalled();
    });
  });
});
