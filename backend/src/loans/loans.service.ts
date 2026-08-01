import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LoansService {
  constructor(private prisma: PrismaService) {}

  async checkoutTool(dto: { toolId: string; borrowerName: string; borrowerContact?: string; dueDate: Date; userId: string; notes?: string }) {
    const tool = await this.prisma.tool.findUnique({ where: { id: dto.toolId } });

    if (!tool) {
      throw new NotFoundException('Tool not found');
    }

    // Business Logic: 409 Conflict if quantityAvailable is 0
    if (tool.quantityAvailable <= 0) {
      throw new ConflictException('Tool is currently unavailable for checkout (quantityAvailable is 0)');
    }

    // Decrement tool available quantity
    const updatedQuantity = tool.quantityAvailable - 1;
    await this.prisma.tool.update({
      where: { id: dto.toolId },
      data: {
        quantityAvailable: updatedQuantity,
        status: updatedQuantity === 0 ? 'CHECKED_OUT' : tool.status,
      },
    });

    return this.prisma.loan.create({
      data: {
        toolId: dto.toolId,
        borrowerName: dto.borrowerName,
        borrowerContact: dto.borrowerContact,
        dueDate: dto.dueDate,
        checkedOutById: dto.userId,
        notes: dto.notes,
        status: 'ACTIVE',
      },
      include: {
        tool: true,
      },
    });
  }

  async returnLoan(loanId: string) {
    const loan = await this.prisma.loan.findUnique({ where: { id: loanId }, include: { tool: true } });

    if (!loan) {
      throw new NotFoundException('Loan record not found');
    }

    // Increment tool available quantity
    await this.prisma.tool.update({
      where: { id: loan.toolId },
      data: {
        quantityAvailable: { increment: 1 },
        status: 'AVAILABLE',
      },
    });

    return this.prisma.loan.update({
      where: { id: loanId },
      data: {
        returnDate: new Date(),
        status: 'RETURNED',
      },
    });
  }

  async getActiveLoans() {
    return this.prisma.loan.findMany({
      where: { status: { in: ['ACTIVE', 'OVERDUE'] } },
      include: { tool: true, checkedOutBy: true },
      orderBy: { dueDate: 'asc' },
    });
  }

  async getLoanHistory() {
    return this.prisma.loan.findMany({
      where: { status: 'RETURNED' },
      include: { tool: true },
      orderBy: { returnDate: 'desc' },
    });
  }
}
