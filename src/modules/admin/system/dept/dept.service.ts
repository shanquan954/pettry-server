import { DeleteReqDto } from "#/common/dto/delete.req.dto";
import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import _ from "lodash";
import { DataSource, In, TreeRepository } from "typeorm";
import { CreateDeptDto, DeptListDto, UpdateDeptDto } from "./dept.dto";
import { Dept } from "./dept.entity";

@Injectable()
export class DeptService {
    constructor(
        @InjectRepository(Dept)
        private readonly deptRepository: TreeRepository<Dept>,
        private readonly dataSource: DataSource,
    ) { }

    /**
     * 获取部门树形列表
     */
    async findAll() {
        return await this.deptRepository.findTrees();
    }

    /**
     * 获取指定ID的部门
     * @param id 部门ID
     */
    async findOne(id: number) {
        return await this.deptRepository
            .findOneOrFail({
                where: { id },
            })
            .catch(() => {
                throw new HttpException('部门不存在', HttpStatus.NOT_FOUND);
            });
    }

    /**
     * 创建部门
     * @param createDeptDto 创建部门DTO
     */
    async create(createDeptDto: CreateDeptDto) {
        const dept = new Dept();
        _.assignIn(dept, createDeptDto);

        // 如果指定了父部门，验证并关联
        if (createDeptDto.parentId > 0) {
            const parent = await this.deptRepository.findOneBy({
                id: createDeptDto.parentId,
            });
            
            if (!parent) {
                throw new HttpException('父级部门不存在', HttpStatus.NOT_FOUND);
            }
            
            dept.parent = parent;
        } else {
            dept.parent = null;
        }
        
        const savedDept = await this.deptRepository.save(dept);
        return {
            id: savedDept.id,
        };
    }

    /**
     * 更新部门
     * @param id 部门ID
     * @param updateDeptDto 更新部门DTO
     */
    async update(id: number, updateDeptDto: UpdateDeptDto) {
        const dept = await this.deptRepository.findOneByOrFail({ id }).catch(() => {
            throw new HttpException('部门不存在', HttpStatus.NOT_FOUND);
        });

        // 防止循环引用
        if (id === updateDeptDto.parentId) {
            throw new HttpException('不能将部门设置为自己的子部门', HttpStatus.BAD_REQUEST);
        }

        // 使用事务保证数据一致性
        await this.dataSource.transaction(async manager => {
            const deptRepo = manager.getTreeRepository(Dept);
            
            // 更新基本信息
            const updateData = _.pick(updateDeptDto, ['name', 'order', 'status', 'remark']);
            Object.assign(dept, updateData);

            // 处理父部门关系
            if (updateDeptDto.parentId > 0) {
                const parent = await deptRepo.findOneBy({ id: updateDeptDto.parentId });
                if (!parent) {
                    throw new HttpException('父级部门不存在', HttpStatus.NOT_FOUND);
                }
                
                // 检查是否会形成循环引用
                const descendants = await deptRepo.findDescendants(dept);
                if (descendants.some(d => d.id === updateDeptDto.parentId)) {
                    throw new HttpException('不能将上级部门设置为当前部门的子部门', HttpStatus.BAD_REQUEST);
                }
                
                dept.parent = parent;
            } else {
                dept.parent = null;
            }

            await deptRepo.save(dept);
        });
    }

    /**
     * 删除部门
     * @param deleteDto 删除DTO
     */
    async delete(deleteDto: DeleteReqDto) {
        const depts = await this.deptRepository.findBy({ id: In(deleteDto.ids) });
        
        if (depts.length === 0) {
            throw new HttpException('未找到要删除的部门', HttpStatus.NOT_FOUND);
        }

        let affectedTotal = 0;
        await this.dataSource.transaction(async (manager) => {
            const deptRepo = manager.getRepository(Dept);
            
            for (const dept of depts) {
                // 检查是否有子部门
                const hasChildren = await deptRepo.findOne({ 
                    where: { parent: { id: dept.id } } 
                });
                
                if (hasChildren) {
                    throw new HttpException(
                        `部门 ${dept.name} 存在子部门，请先删除子部门`,
                        HttpStatus.BAD_REQUEST
                    );
                }

                // 解除关联关系
                dept.users = [];
                dept.parent = null;
                dept.children = [];
                
                await deptRepo.save(dept);
                const result = await deptRepo.delete(dept.id);
                affectedTotal += result.affected || 0;
            }
        });
        
        return affectedTotal;
    }
}