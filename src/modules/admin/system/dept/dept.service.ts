import { DeleteReqDto } from "#/common/dto/delete.req.dto";
import { HttpException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import _ from "lodash";
import { DataSource, In, TreeRepository } from "typeorm";
import { CreateDeptDto, UpdateDeptDto } from "./dept.dto";
import { Dept } from "./dept.entity";

export class DeptService {
    constructor(
        @InjectRepository(Dept)
        private readonly deptRepository: TreeRepository<Dept>,
        private readonly dataSource: DataSource,
    ) { }

    async findAll() {
        return await this.deptRepository.findTrees();
    }

    async findOne(id: number) {
        return await this.deptRepository
            .findOneOrFail({
                where: { id },
            })
            .catch(() => {
                throw new HttpException('部门不存在', 404);
            });
    }

    async create(createDeptDto: CreateDeptDto) {
        const dept: Dept = _.assignIn(new Dept(), createDeptDto);
        if (createDeptDto.parentId > 0) {
            dept.parent = await this.deptRepository.findOneBy({
                id: createDeptDto.parentId,
            });
        } else {
            dept.parent = null;
        }
        const savedDept = await this.deptRepository.save(dept);
        return {
            id: savedDept.id,
        };
    }

    async update(id: number, updateDeptDto: UpdateDeptDto) {
        const dept = await this.deptRepository.findOneByOrFail({ id }).catch(() => {
            throw new HttpException('部门不存在', 404);
        });
        _.assignIn(dept, UpdateDeptDto);
        if (updateDeptDto.parentId > 0) {
            dept.parent = await this.deptRepository
                .findOneByOrFail({
                    id: updateDeptDto.parentId,
                })
                .catch(() => {
                    throw new HttpException('父级部门不存在', 404);
                });
        } else {
            dept.parent = null;
        }
        await this.deptRepository.save(dept);
    }

    async delete(deleteDto: DeleteReqDto) {
        const depts = await this.deptRepository.findBy({ id: In(deleteDto.ids) });
        let affected_total = 0;
        await this.dataSource.transaction(async (manager) => {
            for (const dept of depts) {
                dept.users = [];
                dept.parent = null;
                dept.children = [];
                await manager.getRepository(Dept).save(dept);
                const result = await manager.getRepository(Dept).delete(dept.id);
                affected_total += result.affected;
            }
        });
        return affected_total;
    }
}