import { TestBed } from '@automock/jest';
import { DatapointService } from './datapoint.service';
import { Datapoint } from './entities/datapoint.entity';
import { randomUUID } from 'crypto';
import { CreateDatapointDto } from './dto/create-datapoint.dto';
import { NotFoundException } from '@nestjs/common';
import { UpdateDatapointDto } from './dto/update-datapoint.dto';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';

describe(DatapointService.name, () => {
  let service: DatapointService;
  let repository: jest.Mocked<Repository<Datapoint>>;

  beforeEach(() => {
    const { unit, unitRef } = TestBed.create(DatapointService).compile();
    service = unit;
    repository = unitRef.get(getRepositoryToken(Datapoint) as string);
  });

  describe('create', () => {
    it('should call the repository with the dto and return the created datapoint', async () => {
      const expected: Datapoint = { id: randomUUID() } as any; // @todo factory
      const dto: CreateDatapointDto = {} as any; // @todo factory
      repository.save.mockResolvedValue(expected);

      const actual = await service.create(dto);

      expect(actual).toEqual(expected);
      expect(repository.save).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('list datapoint returning from the repository', async () => {
      const expected: Datapoint[] = [{ id: randomUUID() } as any]; // @todo factory
      repository.find.mockResolvedValue(expected);

      const actual = await service.findAll();

      expect(actual).toEqual(expected);
      expect(repository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should call the repository with the id and return the existing datapoint if it exists', async () => {
      const expected: Datapoint = { id: randomUUID() } as any; // @todo factory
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
    it('should call the repository with the id and the dto and return the updated datapoint if it exists', async () => {
      const expected: Datapoint = { id: randomUUID() } as any; // @todo factory
      const id = expected.id;
      const dto: UpdateDatapointDto = {} as any; // @todo factory
      repository.findOneBy.mockResolvedValue(expected);
      repository.update.mockResolvedValue({ affected: 1 } as any);

      const actual = await service.update(id, dto);

      expect(actual).toEqual(expected);
      expect(repository.update).toHaveBeenCalledWith(id, dto);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id });
    });

    it("should call the repository with the id and dto and throw a not found exception if it does'nt exist", () => {
      const dto: UpdateDatapointDto = {} as any; // @todo factory
      repository.update.mockResolvedValue({ affected: 0 } as any);

      expect(service.update(randomUUID(), dto)).rejects.toThrow(
        NotFoundException,
      );
      expect(repository.findOneBy).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should call the repository with the id and return the removed datapoint if it existed', async () => {
      const expected: Datapoint = { id: randomUUID() } as any; // @todo factory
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
